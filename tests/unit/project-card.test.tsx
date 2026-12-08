import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProjectCard } from "@/components/public/ProjectCard";
import { displayOrder, type ProjectSummary } from "@/lib/projects";

const project = (slug: string, extra: Partial<ProjectSummary> = {}): ProjectSummary => ({
  slug,
  title: slug,
  summary: null,
  category: "systems",
  status: null,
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
});

describe("project order (Addendum 03 section 6.3)", () => {
  it("keeps featured first in the owner's order, then shipped, prototypes and coursework", () => {
    const all = [
      project("course", { status: "coursework" }),
      project("plain-a"),
      project("second", { isFeatured: true, featuredOrder: 2 }),
      project("shipped", { status: "shipped" }),
      project("plain-b"),
      project("first", { isFeatured: true, featuredOrder: 1, status: "coursework" }),
    ];
    expect(displayOrder(all).map((p) => p.slug)).toEqual(["first", "second", "shipped", "plain-a", "plain-b", "course"]);
  });
});

describe("project card without a picture", () => {
  it("still names a very long project and links to it", () => {
    const title = "A project with a very long title that has to wrap over several lines without breaking the card";
    render(<ProjectCard headingLevel="h2" project={project("long", { title })} />);
    expect(screen.getByRole("heading", { level: 2, name: title })).toBeTruthy();
    expect(screen.queryByRole("img")).toBeNull();
    expect(screen.getByRole("link", { name: /Show details/ }).getAttribute("href")).toBe("/projects/long");
  });
});
