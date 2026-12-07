import { dayKey, parseRange } from "@/lib/analytics/range";
import { toCsv } from "@/lib/csv";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { exportEvents, exportSessions } from "@/server/services/admin-analytics";

const sessionColumns = [
  "session_id",
  "started_at",
  "last_seen_at",
  "landing_path",
  "page_views",
  "referrer",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "country",
  "city",
  "device",
  "os",
  "browser",
];
const eventColumns = ["session_id", "created_at", "event", "path", "project", "section", "target", "duration_ms", "scroll_pct"];

/** GET /api/v1/admin/analytics/export?kind=sessions|events&range=...: CSV of the chosen period (Addendum 02 section 7). */
export const GET = adminRoute("admin.analytics.export", async (request) => {
  const params = new URL(request.url).searchParams;
  const range = parseRange({
    range: params.get("range") ?? undefined,
    from: params.get("from") ?? undefined,
    to: params.get("to") ?? undefined,
  });
  const kind = params.get("kind") === "events" ? "events" : "sessions";
  const db = getDb();
  const body =
    kind === "events"
      ? toCsv(eventColumns, await exportEvents(db, range))
      : toCsv(sessionColumns, await exportSessions(db, range));
  const last = dayKey(new Date(range.to.getTime() - 1));
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="visitors-${kind}-${dayKey(range.from)}-to-${last}.csv"`,
      "cache-control": "no-store",
    },
  });
});
