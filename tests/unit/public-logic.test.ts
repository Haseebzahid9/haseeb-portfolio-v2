import { describe, expect, it } from "vitest";
import { availabilityLine, countsSentence, monthRange, textBlocks, yearRange } from "@/lib/format";
import { homeSections, navItems } from "@/lib/layout-content";
import { mainProjects, projectIndex, selectFeatured, type ProjectSummary } from "@/lib/projects";
import {
  emptyFilters,
  facetsOf,
  filterOptions,
  matches,
  parseFilters,
  parseQuery,
  toggleFilter,
  toSearch,
  withQuery,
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

describe("hero lines (FR-003, Addendum 02 section 5.3)", () => {
  it("composes availability with detail and start month", () => {
    expect(availabilityLine({ state: "junior", detail: "remote", availableFrom: "2027-07" })).toBe(
      "Open to junior roles, remote, from July 2027",
    );
  });

  it("has no availability line when unset or not looking", () => {
    expect(availabilityLine(undefined)).toBeNull();
    expect(availabilityLine({ state: "not_looking" })).toBeNull();
  });

  it("counts in one sentence and leaves out zero", () => {
    expect(countsSentence({ projects: 7, internships: 1, technologies: 40, certificates: 0 })).toBe(
      "7 projects, 1 internship, 40 technologies.",
    );
    expect(countsSentence({ projects: 0, internships: 0, technologies: 0, certificates: 0 })).toBeNull();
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
  const cover = { id: "c", kind: "cover" as const, base: "p/c", width: 1280, height: 800, alt: "Screen", isDecorative: false, caption: null, longDescription: null, annotations: [] };

  it("uses featured projects in the owner's order, at most 4", () => {
    const all = [5, 3, 1, 4, 2].map((n) => project(`p${n}`, { isFeatured: true, featuredOrder: n, cover }));
    expect(selectFeatured(all).map((p) => p.slug)).toEqual(["p1", "p2", "p3", "p4"]);
  });

  it("falls back to the 4 most recently published", () => {
    const all = [1, 2, 3, 4].map((n) => project(`p${n}`, { publishedAt: `2026-0${n}-01T00:00:00.000Z`, cover }));
    expect(selectFeatured(all).map((p) => p.slug)).toEqual(["p4", "p3", "p2", "p1"]);
  });

  it("never makes a plate of a project without media, and lists it in the index", () => {
    const all = [
      project("small", { showInOtherWork: true }),
      project("bare", { isFeatured: true, featuredOrder: 1 }),
      project("shot", { isFeatured: true, featuredOrder: 2, cover }),
    ];
    const plates = selectFeatured(mainProjects(all));
    expect(plates.map((p) => p.slug)).toEqual(["shot"]);
    expect(projectIndex(all, plates).map((p) => p.slug)).toEqual(["bare", "small"]);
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

describe("project search (Addendum 02 section 5.4)", () => {
  const facets = facetsOf(project("Face Detector", { summary: "Finds faces in video", technologies: [{ name: "Python", slug: "python" }] }));

  it("needs every word, in the title, summary or technologies", () => {
    expect(matches(facets, emptyFilters(), "video PYTHON")).toBe(true);
    expect(matches(facets, emptyFilters(), "video ruby")).toBe(false);
  });

  it("keeps the query in the URL beside the filters", () => {
    expect(parseQuery(withQuery("face video", "?tech=python"))).toBe("face video");
    expect(withQuery("", "?tech=python&q=x")).toBe("?tech=python");
  });
});
