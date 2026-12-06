import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import type { ProjectPatch } from "@/lib/schemas/admin";
import type { Database } from "@/server/db/client";
import { mediaWidths } from "@/lib/media";
import { projectMedia, projectSections, projects, projectSkills, skillCategories, skills } from "@/server/db/schema";
import { ConflictError, NotFoundError, ValidationError } from "@/server/errors";
import { BUCKETS, getStorage } from "@/server/storage";

export async function getAdminProject(db: Database, id: string) {
  const [row] = await db.select().from(projects).where(eq(projects.id, id));
  if (!row) throw new NotFoundError("Project not found.");
  const sections = await db
    .select()
    .from(projectSections)
    .where(eq(projectSections.projectId, id))
    .orderBy(asc(projectSections.sortOrder));
  const used = await db
    .select({ skillId: projectSkills.skillId, isPrimary: projectSkills.isPrimary })
    .from(projectSkills)
    .where(eq(projectSkills.projectId, id))
    .orderBy(asc(projectSkills.sortOrder));
  return { ...row, sections, skillIds: used.map((u) => u.skillId) };
}

export async function listSkillsByCategory(db: Database) {
  const rows = await db
    .select({ id: skills.id, name: skills.name, category: skillCategories.name })
    .from(skills)
    .innerJoin(skillCategories, eq(skillCategories.id, skills.categoryId))
    .orderBy(asc(skillCategories.sortOrder), asc(skills.sortOrder), asc(skills.name));
  const groups = new Map<string, { name: string; skills: { id: string; name: string }[] }>();
  for (const r of rows) {
    const g = groups.get(r.category) ?? { name: r.category, skills: [] };
    groups.set(r.category, g);
    g.skills.push({ id: r.id, name: r.name });
  }
  return [...groups.values()];
}

const slugFrom = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");

/** New projects start as drafts with a slug made from the title (FR-060). */
export async function createProject(db: Database, title: string) {
  let base = slugFrom(title);
  if (base.length < 3) base = `${base}-project`.replace(/^-/, "").padEnd(3, "x");
  for (let attempt = 0; attempt < 20; attempt++) {
    const slug = attempt === 0 ? base : `${base.slice(0, 74)}-${attempt + 1}`;
    const rows = await db
      .insert(projects)
      .values({ slug, title, sortOrder: 1000 })
      .onConflictDoNothing({ target: projects.slug })
      .returning({ id: projects.id });
    if (rows.length) return rows[0].id;
  }
  throw new ConflictError("Could not find a free address for this title.");
}

const sameInstant = (a: Date, b: string) => Math.abs(a.getTime() - new Date(b).getTime()) < 1;

/** Updates details. Refuses when the project changed since the form was opened (409). Returns old and new slug for revalidation. */
export async function updateProject(db: Database, id: string, patch: ProjectPatch) {
  const { expectedUpdatedAt, ...fields } = patch;
  const [row] = await db.select().from(projects).where(eq(projects.id, id));
  if (!row) throw new NotFoundError("Project not found.");
  if (!sameInstant(row.updatedAt, expectedUpdatedAt)) throw new ConflictError();

  const merged = {
    isOngoing: fields.isOngoing ?? row.isOngoing,
    periodStart: fields.periodStart === undefined ? row.periodStart : fields.periodStart,
    periodEnd: fields.periodEnd === undefined ? row.periodEnd : fields.periodEnd,
  };
  if (merged.isOngoing) fields.periodEnd = null;
  else if (merged.periodEnd && merged.periodStart && merged.periodEnd < merged.periodStart) {
    throw new ValidationError({ periodEnd: "The end date cannot be before the start." });
  }
  if (merged.periodEnd && !merged.periodStart) throw new ValidationError({ periodStart: "Add a start date too." });

  if (fields.slug && fields.slug !== row.slug) {
    const [taken] = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, fields.slug));
    if (taken) throw new ValidationError({ slug: "This address is already used by another project." });
  }
  const [updated] = await db
    .update(projects)
    .set({ ...fields, teamSize: fields.teamSize as number | null | undefined, updatedAt: new Date() })
    .where(eq(projects.id, id))
    .returning({ slug: projects.slug, updatedAt: projects.updatedAt });
  return { oldSlug: row.slug, slug: updated.slug, updatedAt: updated.updatedAt.toISOString() };
}

type SectionInput = { type: (typeof projectSections.$inferInsert)["type"]; heading?: string | null; bodyMd: string; isVisible: boolean };

/** Replaces all sections in the order given (FR-062). One transaction, so a failure keeps the old sections. */
export async function replaceSections(db: Database, id: string, expectedUpdatedAt: string, items: SectionInput[]) {
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(projects).where(eq(projects.id, id)).for("update");
    if (!row) throw new NotFoundError("Project not found.");
    if (!sameInstant(row.updatedAt, expectedUpdatedAt)) throw new ConflictError();
    await tx.delete(projectSections).where(eq(projectSections.projectId, id));
    if (items.length) {
      await tx.insert(projectSections).values(
        items.map((item, index) => ({
          projectId: id,
          type: item.type,
          heading: item.heading ?? null,
          bodyMd: item.bodyMd,
          isVisible: item.isVisible,
          sortOrder: index,
        })),
      );
    }
    const [updated] = await tx
      .update(projects)
      .set({ updatedAt: new Date() })
      .where(eq(projects.id, id))
      .returning({ slug: projects.slug, updatedAt: projects.updatedAt });
    return { slug: updated.slug, updatedAt: updated.updatedAt.toISOString() };
  });
}

/** Replaces the technologies (FR-061): up to 12, at most 4 primary. */
export async function replaceSkills(db: Database, id: string, items: { skillId: string; isPrimary: boolean }[]) {
  if (items.filter((i) => i.isPrimary).length > 4) throw new ValidationError({ items: "Pick 4 primary technologies at most." });
  if (new Set(items.map((i) => i.skillId)).size !== items.length) throw new ValidationError({ items: "Each technology once." });
  return db.transaction(async (tx) => {
    const [row] = await tx.select({ slug: projects.slug }).from(projects).where(eq(projects.id, id));
    if (!row) throw new NotFoundError("Project not found.");
    await tx.delete(projectSkills).where(eq(projectSkills.projectId, id));
    if (items.length) {
      await tx.insert(projectSkills).values(items.map((i, order) => ({ projectId: id, ...i, sortOrder: order })));
    }
    await tx.update(projects).set({ updatedAt: sql`now()` }).where(eq(projects.id, id));
    return { slug: row.slug };
  });
}

/** Deletion needs the exact title typed back (FR-071). */
export async function deleteProject(db: Database, id: string, confirmTitle: string) {
  const [row] = await db.select({ title: projects.title, slug: projects.slug }).from(projects).where(eq(projects.id, id));
  if (!row) throw new NotFoundError("Project not found.");
  if (confirmTitle !== row.title) throw new ValidationError({ confirmTitle: "Type the project title exactly to delete it." });
  const files = await db.select({ base: projectMedia.storageBase }).from(projectMedia).where(eq(projectMedia.projectId, id));
  await db.delete(projects).where(eq(projects.id, id));
  // Stored derivatives go with the project, so deleted work leaves nothing public behind.
  if (files.length) {
    await getStorage()
      .from(BUCKETS.media)
      .remove(files.flatMap((f) => mediaWidths.map((w) => `${f.base}/${w}.webp`)));
  }
  return { slug: row.slug };
}
