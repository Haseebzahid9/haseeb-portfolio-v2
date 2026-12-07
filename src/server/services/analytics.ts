import "server-only";
import { and, eq, gte, lt, sql } from "drizzle-orm";
import { browserOf, deviceOf, osOf, referrerHost } from "@/lib/analytics/user-agent";
import type { CollectInput } from "@/lib/schemas/analytics";
import type { Database } from "@/server/db/client";
import { analyticsDaily, analyticsEvents, analyticsSessions } from "@/server/db/schema";
import { hashValue } from "@/server/http/ip";

/** Raw sessions and events are kept for 13 months (Addendum 02 section 7). */
export const RAW_RETENTION_MONTHS = 13;

/** What the route reads from the request. The IP address only feeds the daily hash and is never stored. */
export type CollectContext = {
  ip: string;
  userAgent: string;
  country: string | null;
  city: string | null;
  salt: string;
  siteUrl: string;
  now?: Date;
};

const day = (date: Date) => date.toISOString().slice(0, 10);

/** Salted with the date, so the same visitor cannot be followed from one day to the next. */
export function dailyHash(ip: string, userAgent: string, salt: string, now: Date): string {
  return hashValue(`${ip}|${userAgent}`, `${salt}:${day(now)}`);
}

/** Vercel sends the city URI-encoded and the country as an ISO code. Anything else is dropped. */
export function geoFromHeaders(headers: Headers): { country: string | null; city: string | null } {
  const country = headers.get("x-vercel-ip-country")?.trim().toUpperCase() ?? "";
  let city = headers.get("x-vercel-ip-city")?.trim() ?? "";
  try {
    city = decodeURIComponent(city);
  } catch {
    city = "";
  }
  return { country: /^[A-Z]{2}$/.test(country) ? country : null, city: city ? city.slice(0, 80) : null };
}

/**
 * Stores one batch. The session row is created from the first batch and only its last-seen time and page count move
 * afterwards, so a later batch cannot rewrite where a visit came from. A session id that belongs to another visitor
 * id is ignored. Returns how many events were stored.
 */
export async function recordBatch(db: Database, input: CollectInput, context: CollectContext): Promise<number> {
  const now = context.now ?? new Date();
  const views = input.events.filter((event) => event.name === "page_view").length;
  const first = input.events[0];

  const stored = await db
    .insert(analyticsSessions)
    .values({
      id: input.sessionId,
      visitorId: input.visitorId,
      dailyHash: dailyHash(context.ip, context.userAgent, context.salt, now),
      startedAt: now,
      lastSeenAt: now,
      landingPath: first.path,
      referrerHost: referrerHost(input.referrer, context.siteUrl),
      utmSource: input.utm?.source ?? null,
      utmMedium: input.utm?.medium ?? null,
      utmCampaign: input.utm?.campaign ?? null,
      country: context.country,
      city: context.city,
      device: deviceOf(context.userAgent, input.screen),
      os: osOf(context.userAgent),
      browser: browserOf(context.userAgent),
      pageViews: views,
    })
    .onConflictDoUpdate({
      target: analyticsSessions.id,
      set: {
        lastSeenAt: now,
        pageViews: sql`${analyticsSessions.pageViews} + ${views}`,
      },
      setWhere: eq(analyticsSessions.visitorId, input.visitorId),
    })
    .returning({ id: analyticsSessions.id });
  if (!stored.length) return 0;

  await db.insert(analyticsEvents).values(
    input.events.map((event, index) => ({
      sessionId: input.sessionId,
      name: event.name,
      path: event.path,
      project: event.project ?? null,
      section: event.section ?? null,
      target: event.target ?? null,
      durationMs: event.durationMs ?? null,
      scrollPct: event.scrollPct ?? null,
      // Keeps the order of a batch when it is read back.
      createdAt: new Date(now.getTime() + index),
    })),
  );
  return input.events.length;
}

type DailyRow = { metric: string; key: string; value: number };

/**
 * Totals for one UTC day, written to analytics_daily so the report still has history after raw rows expire.
 * Rerunning a day replaces its rows.
 */
export async function rollupDay(db: Database, date: string): Promise<number> {
  const from = new Date(`${date}T00:00:00.000Z`);
  const to = new Date(from.getTime() + 24 * 60 * 60 * 1000);
  const inDay = and(gte(analyticsSessions.startedAt, from), lt(analyticsSessions.startedAt, to));
  const eventsInDay = and(gte(analyticsEvents.createdAt, from), lt(analyticsEvents.createdAt, to));

  const [totals] = await db
    .select({
      sessions: sql<number>`count(*)::int`,
      visitors: sql<number>`count(distinct ${analyticsSessions.visitorId})::int`,
      uniques: sql<number>`count(distinct ${analyticsSessions.dailyHash})::int`,
    })
    .from(analyticsSessions)
    .where(inDay);

  const countBy = async (name: string, column: typeof analyticsEvents.path | typeof analyticsEvents.project) =>
    db
      .select({ key: column, value: sql<number>`count(*)::int` })
      .from(analyticsEvents)
      .where(and(eventsInDay, eq(analyticsEvents.name, name)))
      .groupBy(column);

  const sessionsBy = async (column: typeof analyticsSessions.country | typeof analyticsSessions.device) =>
    db
      .select({ key: column, value: sql<number>`count(*)::int` })
      .from(analyticsSessions)
      .where(inDay)
      .groupBy(column);

  const eventTotals = await db
    .select({ key: analyticsEvents.name, value: sql<number>`count(*)::int` })
    .from(analyticsEvents)
    .where(eventsInDay)
    .groupBy(analyticsEvents.name);

  const rows: DailyRow[] = [
    { metric: "sessions", key: "", value: totals.sessions },
    { metric: "visitors", key: "", value: totals.visitors },
    { metric: "unique_hashes", key: "", value: totals.uniques },
    ...eventTotals.map((row) => ({ metric: `event:${row.key}`, key: "", value: row.value })),
    ...(await countBy("page_view", analyticsEvents.path)).map((row) => ({ metric: "page", key: row.key ?? "", value: row.value })),
    ...(await countBy("project_sheet_open", analyticsEvents.project)).map((row) => ({
      metric: "project_open",
      key: row.key ?? "",
      value: row.value,
    })),
    ...(await sessionsBy(analyticsSessions.country)).map((row) => ({ metric: "country", key: row.key ?? "", value: row.value })),
    ...(await sessionsBy(analyticsSessions.device)).map((row) => ({ metric: "device", key: row.key ?? "", value: row.value })),
  ].filter((row) => row.value > 0);

  await db.transaction(async (tx) => {
    await tx.delete(analyticsDaily).where(eq(analyticsDaily.day, date));
    if (rows.length) await tx.insert(analyticsDaily).values(rows.map((row) => ({ day: date, ...row })));
  });
  return rows.length;
}

/** Deletes sessions (and their events) older than the retention period. Returns how many sessions were removed. */
export async function purgeOldAnalytics(db: Database, now = new Date()): Promise<number> {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - RAW_RETENTION_MONTHS);
  const removed = await db
    .delete(analyticsSessions)
    .where(lt(analyticsSessions.lastSeenAt, cutoff))
    .returning({ id: analyticsSessions.id });
  return removed.length;
}

/** The previous UTC day, as YYYY-MM-DD. */
export function previousDay(now = new Date()): string {
  return day(new Date(now.getTime() - 24 * 60 * 60 * 1000));
}
