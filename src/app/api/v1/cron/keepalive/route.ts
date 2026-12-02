import { getDb } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { AuthError } from "@/server/errors";
import { isCronAuthorized } from "@/server/http/cron";
import { ok, withRoute } from "@/server/http/envelope";
import { beat } from "@/server/services/heartbeat";

/** GET /api/v1/cron/keepalive: daily, called by Vercel Cron with the CRON_SECRET bearer token (NFR-049). */
export const GET = withRoute("cron.keepalive", async (request) => {
  if (!isCronAuthorized(request.headers.get("authorization"), getEnv().CRON_SECRET)) throw new AuthError();
  const beatAt = await beat(getDb());
  return ok({ ok: true, beatAt: beatAt.toISOString() });
});
