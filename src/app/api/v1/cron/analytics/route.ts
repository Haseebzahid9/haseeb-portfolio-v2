import { getDb } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { AuthError } from "@/server/errors";
import { isCronAuthorized } from "@/server/http/cron";
import { ok, withRoute } from "@/server/http/envelope";
import { purgeOldActivity } from "@/server/services/activity";
import { purgeOldExchanges } from "@/server/services/assistant";
import { previousDay, purgeOldAnalytics, rollupDay } from "@/server/services/analytics";
import { purgeOldMessages } from "@/server/services/messages";
import { purgeExpiredBuckets } from "@/server/services/rate-limit";

/**
 * GET /api/v1/cron/analytics: daily, after midnight UTC. Totals yesterday into analytics_daily, then removes raw
 * analytics older than 13 months, expired rate-limit buckets and old contact messages (Addendum 02 section 7, FR-085).
 */
export const GET = withRoute("cron.analytics", async (request) => {
  if (!isCronAuthorized(request.headers.get("authorization"), getEnv().CRON_SECRET)) throw new AuthError();
  const db = getDb();
  const day = previousDay();
  const dailyRows = await rollupDay(db, day);
  const purgedSessions = await purgeOldAnalytics(db);
  const purgedBuckets = await purgeExpiredBuckets(db);
  await purgeOldActivity(db);
  await purgeOldExchanges(db);
  const purgedMessages = await purgeOldMessages(db);
  return ok({ day, dailyRows, purgedSessions, purgedBuckets, purgedMessages });
});
