// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { parseRange } from "@/lib/analytics/range";
import type { Database } from "@/server/db/client";
import { analyticsSessions } from "@/server/db/schema";
import {
  dailySeries,
  funnel,
  keyFigures,
  listSessions,
  liveNow,
  projectStats,
  resumeDownloads,
  sessionJourney,
  sessionsBy,
  topPages,
} from "@/server/services/admin-analytics";
import { recordBatch } from "@/server/services/analytics";
import { NotFoundError } from "@/server/errors";
import { createTestDb } from "../helpers/db";

let db: Database;
let close: () => Promise<void>;
const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1";
const ctx = (now: string, userAgent = CHROME) => ({
  ip: "203.0.113.9",
  userAgent,
  country: "PK",
  city: "Lahore",
  salt: "salt-0123456789abcdef",
  siteUrl: "https://haseeb.example",
  now: new Date(now),
});
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const range = parseRange({ range: "7d" }, new Date("2026-12-07T12:00:00.000Z"));

beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  close = () => test.pg.close();
  // Visitor 1: landed, opened a project, viewed the CV, sent a message.
  await recordBatch(
    db,
    {
      visitorId: id(1),
      sessionId: id(11),
      events: [
        { name: "page_view", path: "/" },
        { name: "project_sheet_open", path: "/projects/eyeon", project: "eyeon" },
        { name: "project_sheet_close", path: "/projects/eyeon", project: "eyeon", durationMs: 30_000, scrollPct: 60 },
        { name: "page_leave", path: "/", durationMs: 40_000, scrollPct: 90 },
        { name: "page_view", path: "/resume" },
        { name: "resume_view", path: "/resume" },
        { name: "resume_download", path: "/resume" },
        { name: "contact_submit", path: "/contact" },
      ],
    },
    ctx("2026-12-05T10:00:00.000Z"),
  );
  // Visitor 2: one page on a phone, from LinkedIn.
  await recordBatch(
    db,
    { visitorId: id(2), sessionId: id(12), referrer: "https://linkedin.com/", events: [{ name: "page_view", path: "/" }] },
    ctx("2026-12-06T10:00:00.000Z", IPHONE),
  );
  // Previous period.
  await recordBatch(
    db,
    {
      visitorId: id(3),
      sessionId: id(13),
      events: [
        { name: "page_view", path: "/about" },
        { name: "resume_download", path: "/resume" },
      ],
    },
    ctx("2026-11-28T10:00:00.000Z"),
  );
});
afterAll(async () => {
  await close();
});

describe("Visitors report queries (Addendum 02 section 7)", () => {
  it("counts key figures for the range and the period before", async () => {
    const { current, previous } = await keyFigures(db, range);
    expect(current).toMatchObject({ visitors: 2, sessions: 2, pageViews: 3, projectOpens: 1, cvViews: 1, messages: 1, singlePageSessions: 1 });
    expect(previous).toMatchObject({ visitors: 1, sessions: 1, pageViews: 1 });
  });

  it("fills every day of the series", async () => {
    const series = await dailySeries(db, range);
    expect(series).toHaveLength(7);
    expect(series.find((d) => d.day === "2026-12-05")).toEqual({ day: "2026-12-05", visitors: 1, pageViews: 2 });
    expect(series.find((d) => d.day === "2026-12-03")?.visitors).toBe(0);
  });

  it("builds the funnel step by step", async () => {
    expect((await funnel(db, range)).map((s) => s.sessions)).toEqual([2, 1, 1, 1]);
  });

  it("ranks pages, projects, sources and devices", async () => {
    const pages = await topPages(db, range);
    expect(pages[0]).toMatchObject({ path: "/", views: 2, sessions: 2, avgMs: 20_000 });
    const projects = await projectStats(db, range);
    expect(projects).toEqual([{ project: "eyeon", opens: 1, pageViews: 0, avgMs: 30_000, avgScroll: 60 }]);
    const sources = await sessionsBy(db, range, analyticsSessions.referrerHost);
    expect(sources).toEqual(expect.arrayContaining([{ key: "linkedin.com", sessions: 1 }, { key: "", sessions: 1 }]));
    const devices = await sessionsBy(db, range, analyticsSessions.device);
    expect(devices).toEqual(expect.arrayContaining([{ key: "mobile", sessions: 1 }, { key: "desktop", sessions: 1 }]));
  });

  it("lists sessions newest first and shows one session in order", async () => {
    const { rows, total } = await listSessions(db, range);
    expect(total).toBe(2);
    expect(rows[0].id).toBe(id(12));
    const { events } = await sessionJourney(db, id(11));
    expect(events.map((e) => e.name)).toEqual([
      "page_view",
      "project_sheet_open",
      "project_sheet_close",
      "page_leave",
      "page_view",
      "resume_view",
      "resume_download",
      "contact_submit",
    ]);
    await expect(sessionJourney(db, id(99))).rejects.toBeInstanceOf(NotFoundError);
  });

  it("counts sessions active in the last five minutes", async () => {
    expect(await liveNow(db, new Date("2026-12-06T10:03:00.000Z"))).toBe(1);
    expect(await liveNow(db, new Date("2026-12-06T10:06:00.000Z"))).toBe(0);
  });

  it("counts CV downloads only inside the requested date range", async () => {
    expect(await resumeDownloads(db, range)).toBe(1);
    expect(await resumeDownloads(db, parseRange({ range: "30d" }, new Date("2026-12-07T12:00:00.000Z")))).toBe(2);
  });
});
