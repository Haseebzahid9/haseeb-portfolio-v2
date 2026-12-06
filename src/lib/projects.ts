import type { MediaAsset } from "@/lib/media";

export const categoryLabels: Record<string, string> = {
  "web-application": "Web application",
  website: "Website",
  ai: "AI",
  "computer-vision": "Computer vision",
  database: "Database",
  systems: "Systems",
  game: "Game",
  other: "Other",
};

export const statusLabels = {
  shipped: "Shipped",
  in_progress: "In progress",
  prototype: "Prototype",
  coursework: "Coursework",
  archived: "Archived",
} as const;

export type ProjectStatus = keyof typeof statusLabels;

export type ProjectSummary = {
  slug: string;
  title: string;
  summary: string | null;
  category: string;
  status: ProjectStatus | null;
  role: string | null;
  teamSize: number | null;
  periodStart: string | null;
  periodEnd: string | null;
  isOngoing: boolean;
  isFeatured: boolean;
  featuredOrder: number | null;
  publishedAt: string | null;
  /** Last edit, for the sitemap's lastmod (FR-094). */
  updatedAt?: string | null;
  repoUrl: string | null;
  demoUrl: string | null;
  showInOtherWork: boolean;
  /** The cover image, once one has been uploaded. */
  cover?: MediaAsset | null;
  otherWorkLine: string | null;
  /** Primary technologies first, in the owner's order. */
  technologies: { name: string; slug: string }[];
};

/** Projects with a full entry, as opposed to the one-line "Other work" list (Addendum 01 section 4). */
export const mainProjects = (all: ProjectSummary[]) => all.filter((p) => !p.showInOtherWork);
export const otherWork = (all: ProjectSummary[]) => all.filter((p) => p.showInOtherWork);

/**
 * Home page selection (FR-004, Addendum 02 section 5.4): the two featured plates in the owner's order. With none
 * featured, the 2 most recently published. Task 8 adds the rule that a plate needs real media.
 */
export function selectFeatured(all: ProjectSummary[]): ProjectSummary[] {
  const featured = all.filter((p) => p.isFeatured).sort((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0));
  if (featured.length > 0) return featured.slice(0, 2);
  return [...all].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "")).slice(0, 2);
}
