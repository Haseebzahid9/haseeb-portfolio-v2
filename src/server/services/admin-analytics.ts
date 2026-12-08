import "server-only";
import { and, asc, count, desc, eq, gt, gte, inArray, isNotNull, lt, sql, type SQL } from "drizzle-orm";
import { daysIn, type Range } from "@/lib/analytics/range";
import type { Database } from "@/server/db/client";
import { analyticsEvents as e, analyticsSessions as s } from "@/server/db/schema";
import { NotFoundError } from "@/server/errors";

/** Reads for the admin Visitors report (Addendum 02 section 7). Sessions count by start time, events by their own time. */

type Period = { from: Date; to: Date };

const sessionsIn = ({ from, to }: Period) => and(gte(s.startedAt, from), lt(s.startedAt, to));
const eventsIn = ({ from, to }: Period) => and(gte(e.createdAt, from), lt(e.createdAt, to));
const int = (expression: SQL) => sql<number>`coalesce((${expression})::int, 0)`;
const durationMs = sql`extract(epoch from (${s.lastSeenAt} - ${s.startedAt})) * 1000`;

export type Figures = {
  visitors: number;
  sessions: number;
  pageViews: number;
  avgSessionMs: number | null;
  singlePageSessions: number;
  projectOpens: number;
  cvViews: number;
  cvDownloads: number;
  messages: number;
  guideQuestions: number;
};

async function figures(db: Database, period: Period): Promise<Figures> {
  const [sessions] = await db
    .select({
      sessions: count(),
      visitors: int(sql`count(distinct ${s.visitorId})`),
      avgSessionMs: sql<number | null>`round(avg(${durationMs}))::float8`,
      singlePageSessions: int(sql`count(*) filter (where ${s.pageViews} <= 1)`),
    })
    .from(s)
    .where(sessionsIn(period));
  const named = (name: string) => int(sql`count(*) filter (where ${e.name} = ${name})`);
  const [events] = await db
    .select({
      pageViews: named("page_view"),
      projectOpens: named("project_sheet_open"),
      cvViews: named("resume_view"),
      cvDownloads: named("resume_download"),
      messages: named("contact_submit"),
      guideQuestions: named("assistant_question"),
    })
    .from(e)
    .where(eventsIn(period));
  return { ...sessions, ...events, avgSessionMs: sessions.avgSessionMs === null ? null : Number(sessions.avgSessionMs) };
}

/** Key figures for the range and the period of the same length before it. */
export async function keyFigures(db: Database, range: Range) {
  const [current, previous] = await Promise.all([
    figures(db, range),
    figures(db, { from: range.previousFrom, to: range.from }),
  ]);
  return { current, previous };
}

/** Visitors and page views per UTC day, with zero days filled in. */
export async function dailySeries(db: Database, range: Range) {
  const day = (column: typeof s.startedAt | typeof e.createdAt) =>
    sql<string>`to_char(${column} at time zone 'UTC', 'YYYY-MM-DD')`;
  const [visitors, views] = await Promise.all([
    db
      .select({ day: day(s.startedAt), value: int(sql`count(distinct ${s.visitorId})`) })
      .from(s)
      .where(sessionsIn(range))
      .groupBy(day(s.startedAt)),
    db
      .select({ day: day(e.createdAt), value: count() })
      .from(e)
      .where(and(eventsIn(range), eq(e.name, "page_view")))
      .groupBy(day(e.createdAt)),
  ]);
  const visitorsBy = new Map(visitors.map((row) => [row.day, row.value]));
  const viewsBy = new Map(views.map((row) => [row.day, row.value]));
  return daysIn(range).map((d) => ({ day: d, visitors: visitorsBy.get(d) ?? 0, pageViews: viewsBy.get(d) ?? 0 }));
}

/** Sessions that landed, then opened a project, then viewed the CV, then sent a message. Each step includes the ones before. */
export async function funnel(db: Database, range: Range) {
  const perSession = db
    .select({
      project: sql<boolean>`bool_or(${e.name} = 'project_sheet_open' or (${e.name} = 'page_view' and ${e.project} is not null))`.as(
        "opened_project",
      ),
      cv: sql<boolean>`bool_or(${e.name} in ('resume_view', 'resume_download') or (${e.name} = 'page_view' and ${e.path} = '/resume'))`.as(
        "viewed_cv",
      ),
      contact: sql<boolean>`bool_or(${e.name} = 'contact_submit')`.as("contacted"),
    })
    .from(s)
    .leftJoin(e, eq(e.sessionId, s.id))
    .where(sessionsIn(range))
    .groupBy(s.id)
    .as("per_session");
  const [row] = await db
    .select({
      landed: count(),
      project: int(sql`count(*) filter (where ${perSession.project})`),
      cv: int(sql`count(*) filter (where ${perSession.project} and ${perSession.cv})`),
      contact: int(sql`count(*) filter (where ${perSession.project} and ${perSession.cv} and ${perSession.contact})`),
    })
    .from(perSession);
  return [
    { step: "Landed on the site", sessions: row.landed },
    { step: "Opened a project", sessions: row.project },
    { step: "Viewed the CV", sessions: row.cv },
    { step: "Sent a message", sessions: row.contact },
  ];
}

/** Views per path and the average time spent on each view. */
export async function topPages(db: Database, range: Range, limit = 15) {
  const views = await db
    .select({ path: e.path, views: count(), sessions: int(sql`count(distinct ${e.sessionId})`) })
    .from(e)
    .where(and(eventsIn(range), eq(e.name, "page_view")))
    .groupBy(e.path)
    .orderBy(desc(count()), asc(e.path))
    .limit(limit);
  if (!views.length) return [];
  const time = await db
    .select({ path: e.path, total: sql<number>`coalesce(sum(${e.durationMs}), 0)::float8` })
    .from(e)
    .where(and(eventsIn(range), eq(e.name, "page_leave"), inArray(e.path, views.map((v) => v.path))))
    .groupBy(e.path);
  const totals = new Map(time.map((row) => [row.path, Number(row.total)]));
  return views.map((row) => ({ ...row, avgMs: totals.has(row.path) ? (totals.get(row.path) ?? 0) / row.views : null }));
}

/** Per project: sheet opens, average time and scroll in the sheet, and direct visits to its page. */
export async function projectStats(db: Database, range: Range) {
  return db
    .select({
      project: sql<string>`${e.project}`,
      opens: int(sql`count(*) filter (where ${e.name} = 'project_sheet_open')`),
      pageViews: int(sql`count(*) filter (where ${e.name} = 'page_view')`),
      avgMs: sql<number | null>`avg(${e.durationMs}) filter (where ${e.name} = 'project_sheet_close')::float8`,
      avgScroll: sql<number | null>`round(avg(${e.scrollPct}) filter (where ${e.name} = 'project_sheet_close'))::int`,
    })
    .from(e)
    .where(and(eventsIn(range), isNotNull(e.project)))
    .groupBy(e.project)
    .orderBy(desc(sql`count(*) filter (where ${e.name} = 'project_sheet_open')`), asc(e.project));
}

type Column =
  | typeof s.referrerHost
  | typeof s.country
  | typeof s.device
  | typeof s.os
  | typeof s.browser
  | typeof s.landingPath;

/** Sessions per value of one column, largest first. Null becomes an empty key. */
export async function sessionsBy(db: Database, range: Range, column: Column, limit = 15) {
  const rows = await db
    .select({ key: sql<string>`coalesce(${column}, '')`, sessions: count() })
    .from(s)
    .where(sessionsIn(range))
    .groupBy(column)
    .orderBy(desc(count()))
    .limit(limit);
  return rows;
}

export async function campaigns(db: Database, range: Range, limit = 15) {
  return db
    .select({ source: s.utmSource, medium: s.utmMedium, campaign: s.utmCampaign, sessions: count() })
    .from(s)
    .where(and(sessionsIn(range), sql`(${s.utmSource} is not null or ${s.utmMedium} is not null or ${s.utmCampaign} is not null)`))
    .groupBy(s.utmSource, s.utmMedium, s.utmCampaign)
    .orderBy(desc(count()))
    .limit(limit);
}

export async function cities(db: Database, range: Range, limit = 15) {
  return db
    .select({ country: s.country, city: s.city, sessions: count() })
    .from(s)
    .where(and(sessionsIn(range), isNotNull(s.city)))
    .groupBy(s.country, s.city)
    .orderBy(desc(count()))
    .limit(limit);
}

/** Sessions with activity in the last five minutes. */
export async function liveNow(db: Database, now = new Date()) {
  const [row] = await db
    .select({ sessions: count() })
    .from(s)
    .where(gt(s.lastSeenAt, new Date(now.getTime() - 5 * 60 * 1000)));
  return row.sessions;
}

/** Resume downloads in the selected reporting period. */
export async function resumeDownloads(db: Database, range: Range) {
  const [row] = await db
    .select({ downloads: count() })
    .from(e)
    .where(and(eventsIn(range), eq(e.name, "resume_download")));
  return row.downloads;
}

export const SESSIONS_PER_PAGE = 25;

export async function listSessions(db: Database, range: Range, page = 1) {
  const offset = (Math.max(page, 1) - 1) * SESSIONS_PER_PAGE;
  const [rows, [total]] = await Promise.all([
    db
      .select({
        id: s.id,
        startedAt: s.startedAt,
        durationMs: sql<number>`(${durationMs})::float8`,
        pageViews: s.pageViews,
        landingPath: s.landingPath,
        referrerHost: s.referrerHost,
        country: s.country,
        city: s.city,
        device: s.device,
        browser: s.browser,
      })
      .from(s)
      .where(sessionsIn(range))
      .orderBy(desc(s.startedAt))
      .limit(SESSIONS_PER_PAGE)
      .offset(offset),
    db.select({ n: count() }).from(s).where(sessionsIn(range)),
  ]);
  return { rows: rows.map((row) => ({ ...row, durationMs: Number(row.durationMs) })), total: total.n };
}

/** One session and its events in order, for the journey timeline. */
export async function sessionJourney(db: Database, id: string) {
  const [session] = await db.select().from(s).where(eq(s.id, id));
  if (!session) throw new NotFoundError("Session not found.");
  const events = await db
    .select({
      name: e.name,
      path: e.path,
      project: e.project,
      section: e.section,
      target: e.target,
      durationMs: e.durationMs,
      scrollPct: e.scrollPct,
      createdAt: e.createdAt,
    })
    .from(e)
    .where(eq(e.sessionId, id))
    .orderBy(asc(e.createdAt));
  return { session, events };
}

/** Most rows one CSV export returns. */
export const EXPORT_LIMIT = 50_000;

export async function exportSessions(db: Database, range: Range) {
  return db
    .select({
      session_id: s.id,
      started_at: s.startedAt,
      last_seen_at: s.lastSeenAt,
      landing_path: s.landingPath,
      page_views: s.pageViews,
      referrer: s.referrerHost,
      utm_source: s.utmSource,
      utm_medium: s.utmMedium,
      utm_campaign: s.utmCampaign,
      country: s.country,
      city: s.city,
      device: s.device,
      os: s.os,
      browser: s.browser,
    })
    .from(s)
    .where(sessionsIn(range))
    .orderBy(asc(s.startedAt))
    .limit(EXPORT_LIMIT);
}

export async function exportEvents(db: Database, range: Range) {
  return db
    .select({
      session_id: e.sessionId,
      created_at: e.createdAt,
      event: e.name,
      path: e.path,
      project: e.project,
      section: e.section,
      target: e.target,
      duration_ms: e.durationMs,
      scroll_pct: e.scrollPct,
    })
    .from(e)
    .where(eventsIn(range))
    .orderBy(asc(e.createdAt))
    .limit(EXPORT_LIMIT);
}

/** The latest things visitors did, newest first, with where each session is from. */
export async function recentEvents(db: Database, limit = 12) {
  return db
    .select({
      sessionId: e.sessionId,
      name: e.name,
      path: e.path,
      project: e.project,
      section: e.section,
      target: e.target,
      durationMs: e.durationMs,
      scrollPct: e.scrollPct,
      createdAt: e.createdAt,
      country: s.country,
      device: s.device,
    })
    .from(e)
    .innerJoin(s, eq(s.id, e.sessionId))
    .where(sql`${e.name} not in ('section_view', 'page_leave')`)
    .orderBy(desc(e.createdAt))
    .limit(limit);
}
