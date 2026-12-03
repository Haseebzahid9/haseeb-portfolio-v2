import { describe, expect, it } from "vitest";
import { monthRange, statusItems, textBlocks, yearRange } from "@/lib/format";
import { homeSections, navItems } from "@/lib/layout-content";
import { mainProjects, selectFeatured, type ProjectSummary } from "@/lib/projects";
import {
  emptyFilters,
  facetsOf,
  filterOptions,
  matches,
  parseFilters,
  toggleFilter,
  toSearch,
} from "@/lib/project-filters";

function project(slug: string, extra: Partial<ProjectSummary> = {}): ProjectSummary {
  return {
    slug,
    title: slug,
    summary: null,
    category: "other",
    status: "shipped",
    role: null,
    teamSize: null,
    periodStart: null,
    periodEnd: null,
    isOngoing: false,
    isFeatured: false,
    featuredOrder: null,
    publishedAt: null,
    repoUrl: null,
    demoUrl: null,
    showInOtherWork: false,
    otherWorkLine: null,
    technologies: [],
    ...extra,
  };
}

describe("status line (FR-003)", () => {
  it("marks every unset fact as [TBD]", () => {
    const items = statusItems({});
    expect(items.map((i) => i.term)).toEqual(["Studying", "Graduating", "Based in", "Availability"]);
    for (const item of items) expect(item.value).toMatch(/^\[TBD\]/);
  });

  it("composes availability with detail and start month", () => {
    const items = statusItems({ availability: { state: "junior", detail: "remote", availableFrom: "2027-07" } });
    expect(items.at(-1)).toEqual({ term: "Availability", value: "Open to junior roles, remote, from July 2027" });
  });

  it("omits availability when not looking", () => {
    expect(statusItems({ availability: { state: "not_looking" } }).map((i) => i.term)).not.toContain("Availability");
  });
});

describe("periods", () => {
  it("formats months and years", () => {
    expect(monthRange("2026-06-01", "2026-08-01", false)).toBe("June 2026 to August 2026");
    expect(monthRange("2026-06-01", null, true)).toBe("June 2026 to present");
    expect(yearRange("2025-01-01", "2025-05-01", false)).toBe("2025");
    expect(yearRange("2025-01-01", "2026-05-01", false)).toBe("2025 to 2026");
    expect(yearRange("2025-01-01", null, true)).toBe("2025 to present");
    expect(yearRange(null, null, false)).toBeNull();
  });

  it("splits short texts into paragraphs and bullet lists (FR-114)", () => {
    expect(textBlocks("One\ntwo\n\n- A\n- B\n")).toEqual([
      { type: "text", text: "One two" },
      { type: "list", items: ["A", "B"] },
    ]);
    expect(textBlocks("")).toEqual([]);
  });
});

describe("home sections and navigation (FR-111, FR-121)", () => {
  it("defaults to the order in Addendum 01", () => {
    expect(homeSections({}).map((s) => s.key)).toEqual([
      "projects",
      "about",
      "experience",
      "education",
      "technologies",
      "certificates",
      "currently",
    ]);
    expect(navItems({}).map((i) => i.label)).toEqual([
      "Home",
      "About",
      "Projects",
      "Experience",
      "Certificates",
      "Resume",
      "Contact",
    ]);
  });

  it("follows the owner's order, keeps unlisted sections and drops hidden ones with their link", () => {
    const settings = {
      home_sections: {
        order: ["education" as const, "projects" as const],
        sections: { certificates: { visible: false, heading: "Certificates" } },
      },
    };
    expect(homeSections(settings).map((s) => s.key)).toEqual([
      "education",
      "projects",
      "about",
      "experience",
      "technologies",
      "currently",
    ]);
    expect(navItems(settings).map((i) => i.key)).not.toContain("certificates");
  });

  it("keeps smaller projects out of the full entries", () => {
    expect(mainProjects([project("a"), project("b", { showInOtherWork: true })]).map((p) => p.slug)).toEqual(["a"]);
  });
});

describe("featured selection (FR-004)", () => {
  it("uses featured projects in the owner's order, at most 4", () => {
    const all = [5, 3, 1, 4, 2].map((n) => project(`p${n}`, { isFeatured: true, featuredOrder: n }));
    expect(selectFeatured(all).map((p) => p.slug)).toEqual(["p1", "p2", "p3", "p4"]);
  });

  it("falls back to the 3 most recently published", () => {
    const all = [1, 2, 3, 4].map((n) => project(`p${n}`, { publishedAt: `2026-0${n}-01T00:00:00.000Z` }));
    expect(selectFeatured(all).map((p) => p.slug)).toEqual(["p4", "p3", "p2"]);
  });
});

describe("project filters (FR-014)", () => {
  const node = { name: "Node.js", slug: "nodejs" };
  const react = { name: "React", slug: "react" };
  const all = [
    project("api", { category: "database", technologies: [node] }),
    project("ui", { category: "website", status: "in_progress", technologies: [react] }),
    project("both", { category: "website", technologies: [node, react] }),
  ];
  const shown = (search: string) => all.filter((p) => matches(facetsOf(p), parseFilters(search))).map((p) => p.slug);

  it("combines values in a group with OR and groups with AND", () => {
    expect(shown("")).toEqual(["api", "ui", "both"]);
    expect(shown("?tech=nodejs,react")).toEqual(["api", "ui", "both"]);
    expect(shown("?tech=react&category=website&status=shipped")).toEqual(["both"]);
    expect(shown("?tech=nodejs&status=in_progress")).toEqual([]);
  });

  it("round-trips through the URL and keeps other parameters", () => {
    const filters = toggleFilter(toggleFilter(emptyFilters(), "tech", "nodejs"), "tech", "react");
    expect(toSearch(filters, "?grid=1")).toBe("?grid=1&tech=nodejs,react");
    expect(parseFilters(toSearch(filters))).toEqual(filters);
    expect(toSearch(emptyFilters(), "?tech=react")).toBe("");
  });

  it("ignores malformed values", () => {
    expect(parseFilters("?tech=<script>,react,react").tech).toEqual(["react"]);
  });

  it("counts projects per option", () => {
    expect(filterOptions(all).category).toEqual([
      { value: "website", label: "Website", count: 2 },
      { value: "database", label: "Database", count: 1 },
    ]);
  });
});
