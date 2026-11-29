import { loginSchema } from "@/lib/schemas/auth";
import { safeNext } from "@/lib/safe-next";
import { createSupabaseServerClient } from "@/server/auth/supabase";
import { getDb } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { ForbiddenError, InvalidCredentialsError } from "@/server/errors";
import { parseBody, ok, withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";
import { clientIp, hashValue } from "@/server/http/ip";
import { findAdminByUserId } from "@/server/services/admin-users";
import { assertWithinLimit, recordHit } from "@/server/services/rate-limit";

const PER_IP = { limit: 5, windowSeconds: 15 * 60 }; // FR-055: 5 failed attempts per IP per 15 minutes
const PER_ACCOUNT = { limit: 20, windowSeconds: 24 * 60 * 60 }; // and 20 per account per day

/** POST /api/v1/admin/auth/login (FR-051 to FR-055). Rate limits apply before Supabase is called. */
export const POST = withRoute("admin.auth.login", async (request) => {
  assertSameOrigin(request);
  const body = await parseBody(loginSchema, request);

  const env = getEnv();
  const db = getDb();
  const ipKey = `login:ip:${hashValue(clientIp(request), env.IP_HASH_SALT)}`;
  const accountKey = `login:acct:${hashValue(body.email, env.IP_HASH_SALT)}`;
  await assertWithinLimit(db, ipKey, PER_IP);
  await assertWithinLimit(db, accountKey, PER_ACCOUNT);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: body.email, password: body.password });
  if (error || !data.user) {
    await recordHit(db, ipKey, PER_IP.windowSeconds);
    await recordHit(db, accountKey, PER_ACCOUNT.windowSeconds);
    throw new InvalidCredentialsError(); // same message whatever failed (FR-054)
  }

  // A valid Supabase account that is not on the allow-list never keeps a session (FR-053).
  const admin = await findAdminByUserId(db, data.user.id);
  if (!admin) {
    await supabase.auth.signOut().catch(() => undefined);
    throw new ForbiddenError();
  }

  return ok({ next: safeNext(body.next) });
});
