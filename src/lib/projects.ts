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
  /** The architecture diagram, used as the cover when there is no image. */
  diagram?: MediaAsset | null;
  otherWorkLine: string | null;
  /** Featured projects only: up to three bullets from the features section, further screenshots and the demo. */
  highlights?: string[];
  screens?: MediaAsset[];
  video?: MediaAsset | null;
  /** Primary technologies first, in the owner's order. */
  technologies: { name: string; slug: string }[];
};

/** Projects with a full entry, as opposed to the one-line "Other work" list (Addendum 01 section 4). */
export const mainProjects = (all: ProjectSummary[]) => all.filter((p) => !p.showInOtherWork);
export const otherWork = (all: ProjectSummary[]) => all.filter((p) => p.showInOtherWork);

/** Order on /projects (Addendum 03 section 6.3): featured first, then by status, keeping the owner's order within each. */
export function displayOrder<T extends ProjectSummary>(all: T[]): T[] {
  const rank = (p: ProjectSummary) =>
    p.isFeatured ? (p.featuredOrder ?? 0) : p.status === "shipped" ? 10 : p.status === "coursework" ? 12 : p.status === "archived" ? 13 : 11;
  return [...all].sort((a, b) => rank(a) - rank(b));
}

/** A project that can be a plate: it has real media to show. */
export type PlateProject = ProjectSummary & { cover: MediaAsset };

const hasMedia = (p: ProjectSummary): p is PlateProject => Boolean(p.cover);

/**
 * Home page projects (FR-004, owner decision v4 Amendment 1): the four featured projects in the owner's order. With none
 * featured, the 4 most recently published. A project without media is never a plate.
 */
export function selectFeatured(all: ProjectSummary[]): PlateProject[] {
  const featured = all.filter((p) => p.isFeatured).sort((a, b) => (a.featuredOrder ?? 0) - (b.featuredOrder ?? 0));
  const pool = featured.length ? featured : [...all].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  return pool.filter(hasMedia).slice(0, 4);
}

/** Everything published that is not a plate, full entries before the smaller work. */
export function projectIndex(all: ProjectSummary[], plates: ProjectSummary[]): ProjectSummary[] {
  const shown = new Set(plates.map((p) => p.slug));
  return [...mainProjects(all), ...otherWork(all)].filter((p) => !shown.has(p.slug));
}
