import { after } from "next/server";
import { contactSchema } from "@/lib/schemas/contact";
import { getDb } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { ok, parseBody, withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";
import { clientIp, hashValue } from "@/server/http/ip";
import { createMessage, readNotificationEmail, setNotification } from "@/server/services/messages";
import { sendNotification } from "@/server/services/notify";
import { assertWithinLimit, recordHit } from "@/server/services/rate-limit";
import { verifyTurnstile } from "@/server/services/turnstile";

const PER_HOUR = { limit: 5, windowSeconds: 60 * 60 }; // FR-038
const PER_DAY = { limit: 20, windowSeconds: 24 * 60 * 60 };

/** POST /api/v1/contact (FR-033 to FR-038): validate, rate limit, spam check, store, then notify after responding. */
export const POST = withRoute("contact.create", async (request) => {
  assertSameOrigin(request);
  const body = await parseBody(contactSchema, request);

  // A filled honeypot gets the normal success response and is dropped (FR-035).
  if (body.website) return ok({ received: true }, 201);

  const env = getEnv();
  const ip = clientIp(request);
  const db = getDb();
  const bucket = hashValue(ip, env.IP_HASH_SALT);
  await assertWithinLimit(db, `contact:hour:${bucket}`, PER_HOUR);
  await assertWithinLimit(db, `contact:day:${bucket}`, PER_DAY);

  await verifyTurnstile(body.turnstileToken, env.TURNSTILE_SECRET_KEY, ip);

  const id = await createMessage(db, body);
  await recordHit(db, `contact:hour:${bucket}`, PER_HOUR.windowSeconds);
  await recordHit(db, `contact:day:${bucket}`, PER_DAY.windowSeconds);

  // The visitor gets their answer first; email problems only change notification_status (FR-037).
  after(async () => {
    const result = await sendNotification({
      apiKey: env.RESEND_API_KEY,
      from: env.NOTIFY_FROM_EMAIL,
      to: await readNotificationEmail(db).catch(() => null),
      siteUrl: env.NEXT_PUBLIC_SITE_URL,
      message: body,
      id,
    });
    await setNotification(db, id, result.ok ? "sent" : "failed", result.ok ? undefined : result.error).catch(() => undefined);
  });

  return ok({ received: true }, 201);
});
