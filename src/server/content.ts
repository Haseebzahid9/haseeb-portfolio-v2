import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, type Database } from "@/server/db/client";
import { renderMarkdown, type ContentBlock } from "@/server/services/markdown";
import { readCurrentResume } from "@/server/services/resume";
import * as cv from "@/server/cv-content";
import * as read from "@/server/services/public-content";

/**
 * Cached public reads, tagged so admin mutations can revalidate them (SYSTEM_ARCHITECTURE 12).
 * Without a database (a build before keys exist, or the browser tests that run without one) every list is
 * empty and every unset fact shows as [TBD]. Deployments cannot reach that branch by accident:
 * scripts/check-env.ts fails their build when DATABASE_URL is missing.
 * With a database configured, a failed read throws, so a stale page is kept rather than blanked.
 */
function withDb<T>(query: (db: Database) => Promise<T>, empty: T, fromCv: () => T = () => empty): Promise<T> {
  if (process.env.CONTENT_FALLBACK === "empty") return Promise.resolve(empty);
  // No database configured: show the content as the CV states it (src/server/cv-content.ts).
  if (!process.env.DATABASE_URL || process.env.CONTENT_FALLBACK === "cv") return Promise.resolve(fromCv());
  return query(getDb());
}

export async function getSettings() {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  return withDb(read.readSettings, {}, () => cv.cvSettings);
}

export async function getProjects() {
  "use cache";
  cacheTag("projects", "skills");
  cacheLife("hours");
  return withDb(read.listPublishedProjects, [], cv.cvProjects);
}

export type CaseStudy = Omit<read.ProjectDetail, "sections"> & {
  sections: (read.ProjectDetail["sections"][number] & { blocks: ContentBlock[] })[];
};

/** Renders every section's Markdown on the server, so the client receives only sanitised HTML (FR-020). */
export async function renderCaseStudy(detail: read.ProjectDetail): Promise<CaseStudy> {
  const sections = await Promise.all(
    detail.sections.map(async (section) => ({ ...section, blocks: await renderMarkdown(section.bodyMd) })),
  );
  return { ...detail, sections };
}

export async function getProject(slug: string): Promise<CaseStudy | null> {
  "use cache";
  cacheTag("projects", `project:${slug}`, "skills");
  cacheLife("hours");
  const detail = await withDb((db) => read.readProject(db, slug), null, () => cv.cvProject(slug));
  return detail ? renderCaseStudy(detail) : null;
}

export async function getMarkdown(source: string): Promise<ContentBlock[]> {
  "use cache";
  cacheLife("hours");
  return renderMarkdown(source);
}

export async function getExperience() {
  "use cache";
  cacheTag("experience", "skills");
  cacheLife("hours");
  return withDb(read.listExperience, [], () => cv.cvExperience);
}

export async function getEducation() {
  "use cache";
  cacheTag("education");
  cacheLife("hours");
  return withDb(read.listEducation, [], () => cv.cvEducation);
}

export async function getSkillGroups() {
  "use cache";
  cacheTag("skills", "projects");
  cacheLife("hours");
  return withDb(read.listSkillGroups, [], cv.cvSkillGroups);
}

export async function getCertifications() {
  "use cache";
  cacheTag("certifications");
  cacheLife("hours");
  return withDb(read.listCertifications, [], () => cv.cvCertificates);
}

/** The month of the current CV, for the home page card. Null without a database or a CV. */
export async function getResumeMonth(): Promise<string | null> {
  "use cache";
  cacheTag("resume", "settings");
  cacheLife("hours");
  return withDb(async (db) => (await readCurrentResume(db))?.uploadedAt.toISOString().slice(0, 7) ?? null, null);
}
