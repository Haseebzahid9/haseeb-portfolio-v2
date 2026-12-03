import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb, type Database } from "@/server/db/client";
import * as read from "@/server/services/public-content";

/**
 * Cached public reads, tagged so admin mutations can revalidate them (SYSTEM_ARCHITECTURE 12).
 * Without a database (a build before keys exist, or the browser tests that run without one) every list is
 * empty and every unset fact shows as [TBD]. Deployments cannot reach that branch by accident:
 * scripts/check-env.ts fails their build when DATABASE_URL is missing.
 * With a database configured, a failed read throws, so a stale page is kept rather than blanked.
 */
function withDb<T>(query: (db: Database) => Promise<T>, empty: T): Promise<T> {
  if (process.env.CONTENT_FALLBACK === "empty" || !process.env.DATABASE_URL) return Promise.resolve(empty);
  return query(getDb());
}

export async function getSettings() {
  "use cache";
  cacheTag("settings");
  cacheLife("hours");
  return withDb(read.readSettings, {});
}

export async function getProjects() {
  "use cache";
  cacheTag("projects", "skills");
  cacheLife("hours");
  return withDb(read.listPublishedProjects, []);
}

export async function getExperience() {
  "use cache";
  cacheTag("experience", "skills");
  cacheLife("hours");
  return withDb(read.listExperience, []);
}

export async function getEducation() {
  "use cache";
  cacheTag("education");
  cacheLife("hours");
  return withDb(read.listEducation, []);
}

export async function getSkillGroups() {
  "use cache";
  cacheTag("skills", "projects");
  cacheLife("hours");
  return withDb(read.listSkillGroups, []);
}

export async function getCertifications() {
  "use cache";
  cacheTag("certifications");
  cacheLife("hours");
  return withDb(read.listCertifications, []);
}
