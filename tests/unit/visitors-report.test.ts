import { describe, expect, it } from "vitest";
import { niceMax } from "@/components/admin/visitors/DailyChart";
import { describeEvent } from "@/lib/analytics/describe";
import { change, daysIn, formatDuration, parseRange, rangeQuery } from "@/lib/analytics/range";
import { csvCell, toCsv } from "@/lib/csv";

const now = new Date("2026-12-07T15:30:00.000Z");

describe("report ranges", () => {
  it("defaults to the last 30 days including today, with the previous 30 days before", () => {
    const range = parseRange({}, now);
    expect(range.key).toBe("30d");
    expect(range.to.toISOString()).toBe("2026-12-08T00:00:00.000Z");
    expect(range.from.toISOString()).toBe("2026-11-08T00:00:00.000Z");
    expect(range.previousFrom.toISOString()).toBe("2026-10-09T00:00:00.000Z");
    expect(daysIn(range)).toHaveLength(30);
  });

  it("reads presets and custom days, and falls back on bad input", () => {
    expect(parseRange({ range: "7d" }, now).days).toBe(7);
    const custom = parseRange({ from: "2026-12-01", to: "2026-12-03" }, now);
    expect([custom.key, custom.days, rangeQuery(custom)]).toEqual(["custom", 3, "from=2026-12-01&to=2026-12-03"]);
    expect(parseRange({ from: "2026-12-05", to: "2026-12-01" }, now).key).toBe("30d");
    expect(parseRange({ from: "2026-02-30", to: "2026-03-01" }, now).key).toBe("30d");
    expect(parseRange({ range: "1000d" }, now).key).toBe("30d");
  });

  it("caps a custom range at today and at 13 months", () => {
    expect(parseRange({ from: "2026-12-01", to: "2027-01-01" }, now).to.toISOString()).toBe("2026-12-08T00:00:00.000Z");
    expect(parseRange({ from: "2020-01-01", to: "2026-12-07" }, now).days).toBe(396);
  });
});

describe("report formatting", () => {
  it("shows change against the previous period", () => {
    expect(change(12, 10)).toBe("+20%");
    expect(change(5, 10)).toBe("-50%");
    expect(change(0, 0)).toBe("0%");
    expect(change(3, 0)).toBeNull();
  });

  it("writes durations in words people read", () => {
    expect(formatDuration(42_000)).toBe("42 s");
    expect(formatDuration(185_000)).toBe("3 min 5 s");
    expect(formatDuration(3_840_000)).toBe("1 h 4 min");
    expect(formatDuration(null)).toBe("None");
  });

  it("rounds the chart top to 1, 2 or 5 times a power of ten", () => {
    expect([niceMax(0), niceMax(3), niceMax(7), niceMax(13), niceMax(48), niceMax(120)]).toEqual([4, 4, 10, 20, 50, 200]);
  });

  it("describes each step of a session", () => {
    const base = { path: "/", project: null, section: null, target: null, durationMs: null, scrollPct: null };
    expect(describeEvent({ ...base, name: "page_view" })).toBe("Opened /");
    expect(describeEvent({ ...base, name: "page_leave", durationMs: 65_000, scrollPct: 40 })).toBe(
      "Left / after 1 min 5 s, scrolled 40%",
    );
    expect(describeEvent({ ...base, name: "outbound_click", target: "github.com" })).toBe("Followed a link to github.com");
    expect(describeEvent({ ...base, name: "filter_use", target: "search" })).toBe("Searched the projects");
  });
});

describe("CSV export", () => {
  it("quotes, escapes and defuses formulas", () => {
    expect(csvCell('say "hi", ok')).toBe('"say ""hi"", ok"');
    expect(csvCell("=HYPERLINK(1)")).toBe("'=HYPERLINK(1)");
    expect(csvCell("-1")).toBe("'-1");
    expect(csvCell(null)).toBe("");
    expect(csvCell(new Date("2026-12-01T00:00:00.000Z"))).toBe("2026-12-01T00:00:00.000Z");
    expect(toCsv(["a", "b"], [{ a: 1, b: "x\ny" }])).toBe('a,b\r\n1,"x\ny"\r\n');
  });
});
