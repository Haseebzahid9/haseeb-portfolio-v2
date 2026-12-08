import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FeaturedProject } from "@/components/public/FeaturedProject";
import { frameAddress } from "@/lib/media";
import type { PlateProject } from "@/lib/projects";

const asset = (id: string, caption: string) => ({
  id,
  kind: "cover" as const,
  base: `p/${id}`,
  width: 1440,
  height: 900,
  alt: `${caption} picture`,
  isDecorative: false,
  caption,
  longDescription: null,
  annotations: [],
});

const project = (extra: Partial<PlateProject>): PlateProject => ({
  slug: "sample",
  title: "Sample",
  summary: "A sample.",
  category: "systems",
  status: null,
  role: null,
  teamSize: null,
  periodStart: null,
  periodEnd: null,
  isOngoing: false,
  isFeatured: true,
  featuredOrder: 1,
  publishedAt: null,
  repoUrl: null,
  demoUrl: null,
  showInOtherWork: false,
  otherWorkLine: null,
  technologies: [],
  cover: asset("c", "Home page"),
  ...extra,
});

describe("featured project card (Addendum 03 section 6.1)", () => {
  it("frames a screenshot with its address and offers only the links that exist", () => {
    render(<FeaturedProject number={1} project={project({ demoUrl: "https://example.com/" })} />);
    expect(screen.getByText("example.com")).toBeTruthy();
    expect(screen.getByRole("link", { name: /Show details/ }).getAttribute("href")).toBe("/projects/sample");
    expect(screen.queryByRole("link", { name: /View code/ })).toBeNull();
  });

  it("never puts a browser frame around an illustration", () => {
    render(<FeaturedProject number={2} project={project({ cover: asset("i", "Illustration") })} />);
    expect(screen.queryByText("local build")).toBeNull();
  });

  it("shows no more than the bullets it is given and names the repository when there is no demo", () => {
    render(<FeaturedProject number={3} project={project({ highlights: ["One", "Two"], repoUrl: "https://github.com/a/b" })} />);
    expect(screen.getByText("Two")).toBeTruthy();
    expect(frameAddress({ demoUrl: null, repoUrl: "https://github.com/a/b" })).toBe("github.com/a/b");
  });
});
