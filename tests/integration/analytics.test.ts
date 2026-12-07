// @vitest-environment node
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { CollectInput } from "@/lib/schemas/analytics";
import type { Database } from "@/server/db/client";
import { analyticsDaily, analyticsEvents, analyticsSessions } from "@/server/db/schema";
import { dailyHash, geoFromHeaders, purgeOldAnalytics, recordBatch, rollupDay } from "@/server/services/analytics";
import { createTestDb } from "../helpers/db";

let db: Database;
let close: () => Promise<void>;
beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  close = () => test.pg.close();
});
afterAll(async () => {
  await close();
});

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const context = (now: Date) => ({
  ip: "203.0.113.7",
  userAgent: CHROME,
  country: "PK",
  city: "Lahore",
  salt: "salt-0123456789abcdef",
  siteUrl: "https://haseeb.example",
  now,
});
const VISITOR = "8a4f2c1e-2b3d-4e5f-8a9b-0c1d2e3f4a5b";
const SESSION = "1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b";
const day1 = new Date("2026-12-01T10:00:00.000Z");

describe("analytics service (Addendum 02 section 7)", () => {
  it("creates the session from the first batch and stores no IP address", async () => {
    const input: CollectInput = {
      visitorId: VISITOR,
      sessionId: SESSION,
      referrer: "https://www.linkedin.com/feed/",
      utm: { source: "cv" },
      events: [
        { name: "page_view", path: "/" },
        { name: "section_view", path: "/", section: "projects" },
      ],
    };
    expect(await recordBatch(db, input, context(day1))).toBe(2);
    const [session] = await db.select().from(analyticsSessions).where(eq(analyticsSessions.id, SESSION));
    expect(session).toMatchObject({
      visitorId: VISITOR,
      landingPath: "/",
      referrerHost: "linkedin.com",
      utmSource: "cv",
      country: "PK",
      city: "Lahore",
      device: "desktop",
      os: "Windows",
      browser: "Chrome",
      pageViews: 1,
    });
    expect(JSON.stringify(session)).not.toContain("203.0.113.7");
    expect(session.dailyHash).toBe(dailyHash("203.0.113.7", CHROME, "salt-0123456789abcdef", day1));
  });

  it("changes the unique-visitor hash every day", () => {
    const next = new Date("2026-12-02T10:00:00.000Z");
    expect(dailyHash("203.0.113.7", CHROME, "s", day1)).not.toBe(dailyHash("203.0.113.7", CHROME, "s", next));
  });

  it("keeps the landing details when later batches arrive", async () => {
    const later = new Date(day1.getTime() + 60_000);
    await recordBatch(
      db,
      {
        visitorId: VISITOR,
        sessionId: SESSION,
        referrer: "https://evil.example/",
        events: [
          { name: "page_view", path: "/projects" },
          { name: "project_sheet_open", path: "/projects/eyeon", project: "eyeon" },
          { name: "project_sheet_close", path: "/projects/eyeon", project: "eyeon", durationMs: 42_000, scrollPct: 80 },
        ],
      },
      context(later),
    );
    const [session] = await db.select().from(analyticsSessions).where(eq(analyticsSessions.id, SESSION));
    expect(session.referrerHost).toBe("linkedin.com");
    expect(session.landingPath).toBe("/");
    expect(session.pageViews).toBe(2);
    expect(session.lastSeenAt.toISOString()).toBe(later.toISOString());
  });

  it("ignores a session id sent with another visitor id", async () => {
    const stored = await recordBatch(
      db,
      { visitorId: "00000000-0000-4000-8000-000000000000", sessionId: SESSION, events: [{ name: "page_view", path: "/x" }] },
      context(day1),
    );
    expect(stored).toBe(0);
    const events = await db.select().from(analyticsEvents).where(eq(analyticsEvents.path, "/x"));
    expect(events).toHaveLength(0);
  });

  it("totals a day into analytics_daily and replaces it on a rerun", async () => {
    await rollupDay(db, "2026-12-01");
    const rerun = await rollupDay(db, "2026-12-01");
    const rows = await db.select().from(analyticsDaily).where(eq(analyticsDaily.day, "2026-12-01"));
    expect(rows).toHaveLength(rerun);
    const value = (metric: string, key = "") => rows.find((row) => row.metric === metric && row.key === key)?.value;
    expect(value("sessions")).toBe(1);
    expect(value("visitors")).toBe(1);
    expect(value("event:page_view")).toBe(2);
    expect(value("page", "/projects")).toBe(1);
    expect(value("project_open", "eyeon")).toBe(1);
    expect(value("country", "PK")).toBe(1);
    expect(value("device", "desktop")).toBe(1);
  });

  it("deletes sessions and their events after 13 months", async () => {
    expect(await purgeOldAnalytics(db, new Date("2027-12-01T00:00:00.000Z"))).toBe(0);
    expect(await purgeOldAnalytics(db, new Date("2028-01-02T00:00:00.000Z"))).toBe(1);
    expect(await db.select().from(analyticsEvents)).toHaveLength(0);
  });

  it("reads Vercel geo headers and drops anything malformed", () => {
    expect(geoFromHeaders(new Headers({ "x-vercel-ip-country": "pk", "x-vercel-ip-city": "S%C3%A3o%20Paulo" }))).toEqual({
      country: "PK",
      city: "São Paulo",
    });
    expect(geoFromHeaders(new Headers({ "x-vercel-ip-country": "Pakistan", "x-vercel-ip-city": "%E0%A4%A" }))).toEqual({
      country: null,
      city: null,
    });
  });
});
