import { after, NextResponse, type NextRequest } from "next/server";
import { isBot } from "@/lib/analytics/user-agent";
import { collectSchema } from "@/lib/schemas/analytics";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { logEvent, parseBody, withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";
import { clientIp, hashValue } from "@/server/http/ip";
import { geoFromHeaders, recordBatch } from "@/server/services/analytics";
import { currentCount, recordHit } from "@/server/services/rate-limit";

const LIMIT = { limit: 60, windowSeconds: 10 * 60 };

/** Do Not Track or Global Privacy Control sent by the browser (Addendum 02 section 7). */
function asksNotToTrack(headers: Headers): boolean {
  return headers.get("dnt") === "1" || headers.get("sec-gpc") === "1";
}

/** Only a request with a Supabase session cookie can be the owner; everyone else skips the check. */
async function isAdmin(request: NextRequest): Promise<boolean> {
  if (!request.cookies.getAll().some((cookie) => /^sb-.+-auth-token/.test(cookie.name))) return false;
  try {
    await requireAdmin();
    return true;
  } catch {
    return false;
  }
}

/**
 * POST /api/v1/analytics/collect: first-party visit statistics (Addendum 02 section 7). The visitor gets 202 at once
 * and never sees an error from storage. Bots, Do Not Track, Global Privacy Control, the signed-in owner and
 * over-limit senders are accepted and dropped.
 */
export const POST = withRoute("analytics.collect", async (request) => {
  assertSameOrigin(request);
  const body = await parseBody(collectSchema, request);
  const userAgent = request.headers.get("user-agent") ?? "";
  if (isBot(userAgent) || asksNotToTrack(request.headers)) return new NextResponse(null, { status: 202 });

  const env = getEnv();
  const ip = clientIp(request);
  const { country, city } = geoFromHeaders(request.headers);

  after(async () => {
    try {
      if (await isAdmin(request)) return;
      const db = getDb();
      const key = `analytics:${hashValue(ip, env.IP_HASH_SALT)}`;
      if ((await currentCount(db, key, LIMIT.windowSeconds)) >= LIMIT.limit) return;
      await recordHit(db, key, LIMIT.windowSeconds);
      await recordBatch(db, body, { ip, userAgent, country, city, salt: env.IP_HASH_SALT, siteUrl: env.NEXT_PUBLIC_SITE_URL });
    } catch (error) {
      logEvent("error", { route: "analytics.collect", error: error instanceof Error ? error.message : "unknown" });
    }
  });

  return new NextResponse(null, { status: 202 });
});
