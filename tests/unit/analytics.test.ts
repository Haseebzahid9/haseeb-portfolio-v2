import { describe, expect, it } from "vitest";
import { nextSession, trackingAllowed } from "@/lib/analytics/client";
import { browserOf, deviceOf, isBot, osOf, referrerHost } from "@/lib/analytics/user-agent";
import { collectSchema, SESSION_IDLE_MS } from "@/lib/schemas/analytics";

const CHROME_WIN =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const SAFARI_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const EDGE = `${CHROME_WIN} Edg/131.0`;
const ANDROID_TABLET =
  "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

describe("user agent reading (Addendum 02 section 7)", () => {
  it("reads broad device, system and browser families", () => {
    expect([deviceOf(CHROME_WIN), osOf(CHROME_WIN), browserOf(CHROME_WIN)]).toEqual(["desktop", "Windows", "Chrome"]);
    expect([deviceOf(SAFARI_IPHONE), osOf(SAFARI_IPHONE), browserOf(SAFARI_IPHONE)]).toEqual(["mobile", "iOS", "Safari"]);
    expect(browserOf(EDGE)).toBe("Edge");
    expect(deviceOf(ANDROID_TABLET)).toBe("tablet");
    expect(osOf(ANDROID_TABLET)).toBe("Android");
  });

  it("filters crawlers, previews, scripts and empty user agents", () => {
    for (const agent of ["Googlebot/2.1", "facebookexternalhit/1.1", "curl/8.0", "HeadlessChrome/131", "", null]) {
      expect(isBot(agent)).toBe(true);
    }
    expect(isBot(CHROME_WIN)).toBe(false);
  });

  it("keeps only external referrer hosts", () => {
    const site = "https://haseeb.example";
    expect(referrerHost("https://www.linkedin.com/feed/", site)).toBe("linkedin.com");
    expect(referrerHost("https://haseeb.example/projects", site)).toBeNull();
    expect(referrerHost("not a url", site)).toBeNull();
    expect(referrerHost(undefined, site)).toBeNull();
  });
});

describe("tracking consent", () => {
  const allowed = { optedOut: false, doNotTrack: false, gpc: false, automated: false, path: "/" };

  it("records only when no signal says no", () => {
    expect(trackingAllowed(allowed)).toBe(true);
    expect(trackingAllowed({ ...allowed, optedOut: true })).toBe(false);
    expect(trackingAllowed({ ...allowed, doNotTrack: true })).toBe(false);
    expect(trackingAllowed({ ...allowed, gpc: true })).toBe(false);
    expect(trackingAllowed({ ...allowed, automated: true })).toBe(false);
    expect(trackingAllowed({ ...allowed, path: "/haseebali1977/messages" })).toBe(false);
  });

  it("starts a new session after 30 minutes without activity", () => {
    const id = () => "new";
    expect(nextSession(null, 1000, id)).toEqual({ session: { id: "new", last: 1000 }, fresh: true });
    const kept = nextSession({ id: "old", last: 0 }, SESSION_IDLE_MS - 1, id);
    expect(kept).toEqual({ session: { id: "old", last: SESSION_IDLE_MS - 1 }, fresh: false });
    expect(nextSession({ id: "old", last: 0 }, SESSION_IDLE_MS, id).fresh).toBe(true);
  });
});

describe("collect schema", () => {
  const base = {
    visitorId: "8a4f2c1e-2b3d-4e5f-8a9b-0c1d2e3f4a5b",
    sessionId: "1b2c3d4e-5f60-4718-9a0b-1c2d3e4f5a6b",
    events: [{ name: "page_view", path: "/" }],
  };

  it("accepts a valid batch", () => {
    expect(collectSchema.safeParse(base).success).toBe(true);
  });

  it("rejects unknown events, external paths, bad ids and oversized batches", () => {
    expect(collectSchema.safeParse({ ...base, events: [{ name: "click", path: "/" }] }).success).toBe(false);
    expect(collectSchema.safeParse({ ...base, events: [{ name: "page_view", path: "https://x.test/" }] }).success).toBe(false);
    expect(collectSchema.safeParse({ ...base, visitorId: "abc" }).success).toBe(false);
    expect(collectSchema.safeParse({ ...base, events: Array(21).fill(base.events[0]) }).success).toBe(false);
    expect(collectSchema.safeParse({ ...base, events: [{ name: "page_leave", path: "/", scrollPct: 101 }] }).success).toBe(
      false,
    );
  });
});
