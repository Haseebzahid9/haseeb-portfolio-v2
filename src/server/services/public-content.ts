import "server-only";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { ProjectSummary } from "@/lib/projects";
import { publicSettingSchemas, type PublicSettings } from "@/lib/schemas/settings";
import type { Database } from "@/server/db/client";
import {
  certifications,
  education,
  experience,
  experienceSkills,
  projects,
  projectSkills,
  siteSettings,
  skillCategories,
  skills,
} from "@/server/db/schema";

/**
 * Read models for the public pages. Only published projects and visible rows leave this file, and private
 * settings fields (such as the notification email) are stripped by the Zod schemas.
 */

export async function readSettings(db: Database): Promise<PublicSettings> {
  const rows = await db.select({ key: siteSettings.key, value: siteSettings.value }).from(siteSettings);
  const out: Record<string, unknown> = {};
  for (const { key, value } of rows) {
    if (!(key in publicSettingSchemas)) continue;
    const parsed = publicSettingSchemas[key as keyof typeof publicSettingSchemas].safeParse(value);
    if (parsed.success) out[key] = parsed.data;
  }
  return out as PublicSettings;
}

/** Published projects in /work order (FR-013). */
export async function listPublishedProjects(db: Database): Promise<ProjectSummary[]> {
  const published = eq(projects.publication, "published");
  const rows = await db
    .select()
    .from(projects)
    .where(published)
    .orderBy(asc(projects.sortOrder), sql`${projects.periodStart} desc nulls last`);

  const used = await db
    .select({ projectId: projectSkills.projectId, name: skills.name, slug: skills.slug })
    .from(projectSkills)
    .innerJoin(skills, eq(skills.id, projectSkills.skillId))
    .innerJoin(projects, eq(projects.id, projectSkills.projectId))
    .where(and(published, eq(skills.isVisible, true)))
    .orderBy(desc(projectSkills.isPrimary), asc(projectSkills.sortOrder), asc(skills.name));

  return rows.map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    category: p.category,
    status: p.status,
    role: p.role,
    teamSize: p.teamSize,
    periodStart: p.periodStart,
    periodEnd: p.periodEnd,
    isOngoing: p.isOngoing,
    isFeatured: p.isFeatured,
    featuredOrder: p.featuredOrder,
    publishedAt: p.publishedAt?.toISOString() ?? null,
    repoUrl: p.repoUrl,
    demoUrl: p.demoUrl,
    showInOtherWork: p.showInOtherWork,
    otherWorkLine: p.otherWorkLine,
    technologies: used.filter((t) => t.projectId === p.id).map(({ name, slug }) => ({ name, slug })),
  }));
}

/** Visible experience in the owner's order, newest first within the same position (FR-026). */
export async function listExperience(db: Database) {
  const rows = await db
    .select()
    .from(experience)
    .where(eq(experience.isVisible, true))
    .orderBy(asc(experience.sortOrder), desc(experience.startMonth));
  const used = await db
    .select({ experienceId: experienceSkills.experienceId, name: skills.name })
    .from(experienceSkills)
    .innerJoin(skills, eq(skills.id, experienceSkills.skillId))
    .where(eq(skills.isVisible, true))
    .orderBy(asc(experienceSkills.sortOrder), asc(skills.name));
  return rows.map((e) => ({
    id: e.id,
    role: e.role,
    organisation: e.organisation,
    organisationUrl: e.organisationUrl,
    employmentType: e.employmentType,
    location: e.location,
    locationType: e.locationType,
    startMonth: e.startMonth,
    endMonth: e.endMonth,
    isCurrent: e.isCurrent,
    description: e.descriptionMd,
    technologies: used.filter((s) => s.experienceId === e.id).map((s) => s.name),
  }));
}

export async function listEducation(db: Database) {
  const rows = await db
    .select()
    .from(education)
    .where(eq(education.isVisible, true))
    .orderBy(asc(education.sortOrder), desc(education.startYear));
  return rows.map((e) => ({
    id: e.id,
    degree: e.degree,
    field: e.field,
    institution: e.institution,
    startYear: e.startYear,
    endYear: e.endYear,
    isExpected: e.isExpected,
    coursework: e.coursework,
    description: e.descriptionMd,
  }));
}

/** Skills grouped by category, each with the published projects that use it (FR-028). */
export async function listSkillGroups(db: Database) {
  const rows = await db
    .select({
      categoryId: skillCategories.id,
      category: skillCategories.name,
      skillId: skills.id,
      name: skills.name,
      slug: skills.slug,
    })
    .from(skills)
    .innerJoin(skillCategories, eq(skillCategories.id, skills.categoryId))
    .where(and(eq(skills.isVisible, true), eq(skillCategories.isVisible, true)))
    .orderBy(asc(skillCategories.sortOrder), asc(skillCategories.name), asc(skills.sortOrder), asc(skills.name));
  const links = await db
    .select({ skillId: projectSkills.skillId, slug: projects.slug, title: projects.title })
    .from(projectSkills)
    .innerJoin(projects, eq(projects.id, projectSkills.projectId))
    .where(eq(projects.publication, "published"))
    .orderBy(asc(projects.sortOrder), asc(projects.title));

  type Skill = { id: string; name: string; slug: string; projects: { slug: string; title: string }[] };
  const groups = new Map<string, { id: string; name: string; skills: Skill[] }>();
  for (const row of rows) {
    const group = groups.get(row.categoryId) ?? { id: row.categoryId, name: row.category, skills: [] };
    groups.set(row.categoryId, group);
    group.skills.push({
      id: row.skillId,
      name: row.name,
      slug: row.slug,
      projects: links.filter((l) => l.skillId === row.skillId).map(({ slug, title }) => ({ slug, title })),
    });
  }
  return [...groups.values()];
}

/** Visible certificates in the owner's order (FR-117). Images are served once uploads exist (Phase 5). */
export async function listCertifications(db: Database) {
  const rows = await db
    .select()
    .from(certifications)
    .where(eq(certifications.isVisible, true))
    .orderBy(asc(certifications.sortOrder), asc(certifications.name));
  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    issuer: c.issuer,
    issueMonth: c.issueMonth,
    credentialId: c.credentialId,
    credentialUrl: c.credentialUrl,
    description: c.description,
  }));
}

export type Certificate = Awaited<ReturnType<typeof listCertifications>>[number];
export type ExperienceEntry = Awaited<ReturnType<typeof listExperience>>[number];
export type EducationEntry = Awaited<ReturnType<typeof listEducation>>[number];
export type SkillGroup = Awaited<ReturnType<typeof listSkillGroups>>[number];
