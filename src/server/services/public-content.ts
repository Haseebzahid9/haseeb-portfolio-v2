import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Annotation, MediaAsset } from "@/lib/media";
import { mainProjects, type ProjectSummary } from "@/lib/projects";
import { publicSettingSchemas, type PublicSettings } from "@/lib/schemas/settings";
import type { Database } from "@/server/db/client";
import {
  certifications,
  education,
  experience,
  experienceSkills,
  projectMedia,
  projectRelated,
  projects,
  projectSections,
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

export const toMediaAsset = (m: typeof projectMedia.$inferSelect): MediaAsset => ({
  id: m.id,
  kind: m.kind,
  base: m.storageBase,
  width: m.width,
  height: m.height,
  alt: m.alt,
  isDecorative: m.isDecorative,
  caption: m.caption,
  longDescription: m.longDescription,
  annotations: m.annotations as Annotation[],
});

type ProjectRow = typeof projects.$inferSelect;

/** Adds technologies and the cover image to project rows, keeping their order. */
async function toSummaries(db: Database, rows: ProjectRow[]): Promise<ProjectSummary[]> {
  if (!rows.length) return [];
  const ids = rows.map((p) => p.id);
  const used = await db
    .select({ projectId: projectSkills.projectId, name: skills.name, slug: skills.slug })
    .from(projectSkills)
    .innerJoin(skills, eq(skills.id, projectSkills.skillId))
    .where(and(inArray(projectSkills.projectId, ids), eq(skills.isVisible, true)))
    .orderBy(desc(projectSkills.isPrimary), asc(projectSkills.sortOrder), asc(skills.name));
  const coverIds = rows.flatMap((p) => (p.coverMediaId ? [p.coverMediaId] : []));
  const covers = coverIds.length ? await db.select().from(projectMedia).where(inArray(projectMedia.id, coverIds)) : [];

  const diagrams = await db
    .select()
    .from(projectMedia)
    .where(and(inArray(projectMedia.projectId, ids), eq(projectMedia.kind, "diagram")))
    .orderBy(asc(projectMedia.sortOrder));

  // The home page cards also need bullets, more screens and the demo; only featured projects pay for them.
  const featuredIds = rows.flatMap((p) => (p.isFeatured ? [p.id] : []));
  const extras = featuredIds.length
    ? await db
        .select()
        .from(projectMedia)
        .where(and(inArray(projectMedia.projectId, featuredIds), inArray(projectMedia.kind, ["fullpage_screenshot", "gallery", "demo_video"])))
        .orderBy(asc(projectMedia.sortOrder), asc(projectMedia.createdAt))
    : [];
  const features = featuredIds.length
    ? await db
        .select({ projectId: projectSections.projectId, bodyMd: projectSections.bodyMd })
        .from(projectSections)
        .where(and(inArray(projectSections.projectId, featuredIds), eq(projectSections.type, "features"), eq(projectSections.isVisible, true)))
    : [];

  return rows.map((p) => {
    const mine = extras.filter((m) => m.projectId === p.id);
    const demo = mine.find((m) => m.kind === "demo_video");
    const highlights = features
      .filter((f) => f.projectId === p.id)
      .flatMap((f) => f.bodyMd.split("\n"))
      .flatMap((line) => (line.startsWith("- ") ? [line.slice(2).trim()] : []))
      .slice(0, 3);
    const diagram = diagrams.find((m) => m.projectId === p.id);
    const cover = covers.find((m) => m.id === p.coverMediaId);
    return {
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
      updatedAt: p.updatedAt.toISOString(),
      repoUrl: p.repoUrl,
      demoUrl: p.demoUrl,
      showInOtherWork: p.showInOtherWork,
      otherWorkLine: p.otherWorkLine,
      cover: cover ? toMediaAsset(cover) : null,
      diagram: diagram ? toMediaAsset(diagram) : null,
      highlights,
      screens: mine.filter((m) => m.kind !== "demo_video").map(toMediaAsset),
      video: demo ? toMediaAsset(demo) : null,
      technologies: used.filter((t) => t.projectId === p.id).map(({ name, slug }) => ({ name, slug })),
    };
  });
}

/** Published projects in /projects order (FR-013). */
export async function listPublishedProjects(db: Database): Promise<ProjectSummary[]> {
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.publication, "published"))
    .orderBy(asc(projects.sortOrder), sql`${projects.periodStart} desc nulls last`);
  return toSummaries(db, rows);
}

/**
 * One case study (FR-016 to FR-024). Only published projects are readable (FR-066); `includeDraft` is for the
 * owner's preview, and its callers must have checked the admin session first.
 */
export async function readProject(db: Database, slug: string, { includeDraft = false } = {}) {
  const [row] = await db.select().from(projects).where(eq(projects.slug, slug));
  if (!row || (!includeDraft && row.publication !== "published")) return null;

  const sections = await db
    .select({
      id: projectSections.id,
      type: projectSections.type,
      heading: projectSections.heading,
      bodyMd: projectSections.bodyMd,
    })
    .from(projectSections)
    .where(and(eq(projectSections.projectId, row.id), eq(projectSections.isVisible, true)))
    .orderBy(asc(projectSections.sortOrder));
  const media = await db
    .select()
    .from(projectMedia)
    .where(eq(projectMedia.projectId, row.id))
    .orderBy(asc(projectMedia.sortOrder), asc(projectMedia.createdAt));

  const [summary] = await toSummaries(db, [row]);
  const all = await listPublishedProjects(db);
  const others = all.filter((p) => p.slug !== slug);

  // Related: the owner's picks, otherwise the same category (FR-024).
  const picked = await db
    .select({ slug: projects.slug })
    .from(projectRelated)
    .innerJoin(projects, eq(projects.id, projectRelated.relatedProjectId))
    .where(and(eq(projectRelated.projectId, row.id), eq(projects.publication, "published")))
    .orderBy(asc(projectRelated.sortOrder));
  const related = picked.length
    ? picked.flatMap(({ slug: other }) => others.filter((p) => p.slug === other))
    : mainProjects(others).filter((p) => p.category === row.category);

  const ordered = mainProjects(all);
  const at = ordered.findIndex((p) => p.slug === slug);
  const neighbour = (index: number) => {
    const found = at < 0 ? undefined : ordered[index];
    return found ? { slug: found.slug, title: found.title } : null;
  };

  return {
    ...summary,
    id: row.id,
    publication: row.publication,
    links: row.links as { label: string; url: string }[],
    linksNote: row.linksNote,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    ogMedia: media.filter((m) => m.id === row.ogMediaId).map(toMediaAsset)[0] ?? null,
    updatedAt: row.updatedAt.toISOString(),
    sections,
    media: media.map(toMediaAsset),
    related: related.slice(0, 2),
    previous: neighbour(at - 1),
    next: neighbour(at + 1),
  };
}

export type ProjectDetail = NonNullable<Awaited<ReturnType<typeof readProject>>>;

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
    logoBase: e.logoBase,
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
    logoBase: e.logoBase,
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
      logoBase: skills.logoBase,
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

  const interned = await db
    .select({ skillId: experienceSkills.skillId, organisation: experience.organisation })
    .from(experienceSkills)
    .innerJoin(experience, eq(experience.id, experienceSkills.experienceId))
    .where(and(eq(experience.isVisible, true), eq(experience.employmentType, "internship")))
    .orderBy(desc(experience.startMonth));

  type Skill = {
    id: string;
    name: string;
    slug: string;
    logoBase: string | null;
    projects: { slug: string; title: string }[];
    /** Organisations where this was used during an internship. */
    internships: string[];
  };
  const groups = new Map<string, { id: string; name: string; skills: Skill[] }>();
  for (const row of rows) {
    const group = groups.get(row.categoryId) ?? { id: row.categoryId, name: row.category, skills: [] };
    groups.set(row.categoryId, group);
    group.skills.push({
      id: row.skillId,
      name: row.name,
      slug: row.slug,
      logoBase: row.logoBase,
      projects: links.filter((l) => l.skillId === row.skillId).map(({ slug, title }) => ({ slug, title })),
      internships: [...new Set(interned.filter((i) => i.skillId === row.skillId).map((i) => i.organisation))],
    });
  }
  return [...groups.values()];
}

/** Visible certificates in the owner's order (FR-117). */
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
    logoBase: c.logoBase,
    image: c.imageBase ? { base: c.imageBase, width: c.imageWidth ?? 0, height: c.imageHeight ?? 0, alt: c.imageAlt ?? c.name } : null,
  }));
}

export type Certificate = Awaited<ReturnType<typeof listCertifications>>[number];
export type ExperienceEntry = Awaited<ReturnType<typeof listExperience>>[number];
export type EducationEntry = Awaited<ReturnType<typeof listEducation>>[number];
export type SkillGroup = Awaited<ReturnType<typeof listSkillGroups>>[number];
