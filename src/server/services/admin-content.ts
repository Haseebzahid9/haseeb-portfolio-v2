import "server-only";
import { asc, desc, eq, sql } from "drizzle-orm";
import type { AnyPgColumn, PgTable } from "drizzle-orm/pg-core";
import type { z } from "zod";
import {
  certificationBody,
  educationBody,
  experienceBody,
  skillBody,
  skillCategoryBody,
  type ContentResource,
} from "@/lib/schemas/content";
import type { Database } from "@/server/db/client";
import {
  certifications,
  education,
  experience,
  experienceSkills,
  projects,
  projectSkills,
  skillCategories,
  skills,
} from "@/server/db/schema";
import { AppError, ConflictError, NotFoundError, ValidationError } from "@/server/errors";

/** Public cache tags each resource feeds (FR-078). */
export const resourceTags: Record<ContentResource, string[]> = {
  experience: ["experience"],
  education: ["education"],
  certifications: ["certifications"],
  "skill-categories": ["skills", "projects", "experience"],
  skills: ["skills", "projects", "experience"],
};

const toMonth = (v: string | null | undefined) => (v ? `${v}-01` : null);
const fromMonth = (v: string | null) => (v ? v.slice(0, 7) : "");

const slugify = (name: string) =>
  name
    .toLowerCase()
    .replace(/\+/g, "p")
    .replace(/#/g, "sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "item";

async function freeSlug(db: Database, table: typeof skills | typeof skillCategories, base: string, selfId?: string) {
  for (let i = 1; i < 50; i++) {
    const candidate = i === 1 ? base : `${base.slice(0, 56)}-${i}`;
    const [hit] = await db.select({ id: table.id }).from(table).where(eq(table.slug, candidate));
    if (!hit || hit.id === selfId) return candidate;
  }
  throw new ConflictError("Could not find a free slug for this name.");
}

function checkStamp(current: Date, expected: string | null | undefined) {
  if (expected && Math.abs(current.getTime() - new Date(expected).getTime()) >= 1) throw new ConflictError();
}

/** Postgres unique violations become a field error instead of a 500. */
async function friendly<T>(work: Promise<T>, field: string, message: string): Promise<T> {
  try {
    return await work;
  } catch (error) {
    const code = (error as { cause?: { code?: string }; code?: string }).cause?.code ?? (error as { code?: string }).code;
    if (code === "23505") throw new ValidationError({ [field]: message });
    throw error;
  }
}

/* ---------- Lists (admin form shape) ---------- */

export async function listResource(db: Database, resource: ContentResource) {
  switch (resource) {
    case "experience": {
      const rows = await db.select().from(experience).orderBy(asc(experience.sortOrder), desc(experience.startMonth));
      const links = await db.select().from(experienceSkills).orderBy(asc(experienceSkills.sortOrder));
      return rows.map((r) => ({
        id: r.id,
        updatedAt: r.updatedAt.toISOString(),
        role: r.role,
        organisation: r.organisation,
        logoBase: r.logoBase,
        organisationUrl: r.organisationUrl ?? "",
        employmentType: r.employmentType,
        location: r.location ?? "",
        locationType: r.locationType ?? "",
        startMonth: fromMonth(r.startMonth),
        endMonth: fromMonth(r.endMonth),
        isCurrent: r.isCurrent,
        descriptionMd: r.descriptionMd,
        skillIds: links.filter((l) => l.experienceId === r.id).map((l) => l.skillId),
        isVisible: r.isVisible,
      }));
    }
    case "education": {
      const rows = await db.select().from(education).orderBy(asc(education.sortOrder), desc(education.startYear));
      return rows.map((r) => ({
        id: r.id,
        updatedAt: r.updatedAt.toISOString(),
        degree: r.degree,
        field: r.field ?? "",
        institution: r.institution,
        logoBase: r.logoBase,
        institutionUrl: r.institutionUrl ?? "",
        startYear: String(r.startYear),
        endYear: r.endYear == null ? "" : String(r.endYear),
        isExpected: r.isExpected,
        coursework: r.coursework,
        descriptionMd: r.descriptionMd,
        isVisible: r.isVisible,
      }));
    }
    case "certifications": {
      const rows = await db.select().from(certifications).orderBy(asc(certifications.sortOrder), asc(certifications.name));
      return rows.map((r) => ({
        id: r.id,
        updatedAt: r.updatedAt.toISOString(),
        name: r.name,
        issuer: r.issuer,
        logoBase: r.logoBase,
        imageBase: r.imageBase,
        imageAlt: r.imageAlt ?? "",
        issueMonth: fromMonth(r.issueMonth),
        credentialId: r.credentialId ?? "",
        credentialUrl: r.credentialUrl ?? "",
        description: r.description ?? "",
        isVisible: r.isVisible,
      }));
    }
    case "skill-categories": {
      const rows = await db.select().from(skillCategories).orderBy(asc(skillCategories.sortOrder), asc(skillCategories.name));
      return rows.map((r) => ({ id: r.id, name: r.name, slug: r.slug, isVisible: r.isVisible }));
    }
    case "skills": {
      const rows = await db
        .select({ skill: skills })
        .from(skills)
        .innerJoin(skillCategories, eq(skillCategories.id, skills.categoryId))
        .orderBy(asc(skillCategories.sortOrder), asc(skills.sortOrder), asc(skills.name));
      return rows.map(({ skill: r }) => ({
        id: r.id,
        logoBase: r.logoBase,
        name: r.name,
        slug: r.slug,
        categoryId: r.categoryId,
        url: r.url ?? "",
        isVisible: r.isVisible,
      }));
    }
  }
}

/* ---------- Create and update ---------- */

async function nextOrder(db: Database, table: PgTable & { sortOrder: AnyPgColumn }) {
  const [{ max }] = await db
    .select({ max: sql<number>`coalesce(max(${table.sortOrder}), -1)::int` })
    .from(table as typeof experience);
  return max + 1;
}

async function replaceExperienceSkills(db: Database, id: string, skillIds: string[]) {
  await db.delete(experienceSkills).where(eq(experienceSkills.experienceId, id));
  const unique = [...new Set(skillIds)];
  if (unique.length) await db.insert(experienceSkills).values(unique.map((skillId, i) => ({ experienceId: id, skillId, sortOrder: i })));
}

export async function saveResource(db: Database, resource: ContentResource, body: unknown, id?: string) {
  switch (resource) {
    case "experience": {
      const v = body as z.infer<typeof experienceBody>;
      const values = {
        role: v.role,
        organisation: v.organisation,
        organisationUrl: v.organisationUrl ?? null,
        employmentType: v.employmentType,
        location: v.location ?? null,
        locationType: v.locationType ?? null,
        startMonth: toMonth(v.startMonth)!,
        endMonth: v.isCurrent ? null : toMonth(v.endMonth),
        isCurrent: v.isCurrent,
        descriptionMd: v.descriptionMd,
        isVisible: v.isVisible,
      };
      return db.transaction(async (tx) => {
        let rowId = id;
        let updatedAt: string | undefined;
        if (id) {
          const [row] = await tx.select({ u: experience.updatedAt }).from(experience).where(eq(experience.id, id)).for("update");
          if (!row) throw new NotFoundError("Entry not found.");
          checkStamp(row.u, v.expectedUpdatedAt);
          const [u] = await tx.update(experience).set({ ...values, updatedAt: new Date() }).where(eq(experience.id, id)).returning({ u: experience.updatedAt });
          updatedAt = u.u.toISOString();
        } else {
          const sortOrder = await nextOrder(tx as unknown as Database, experience);
          [{ id: rowId }] = await tx.insert(experience).values({ ...values, sortOrder }).returning({ id: experience.id });
        }
        await replaceExperienceSkills(tx as unknown as Database, rowId!, v.skillIds);
        return { id: rowId!, updatedAt };
      });
    }
    case "education": {
      const v = body as z.infer<typeof educationBody>;
      const values = {
        degree: v.degree,
        field: v.field ?? null,
        institution: v.institution,
        institutionUrl: v.institutionUrl ?? null,
        startYear: v.startYear!,
        endYear: v.endYear ?? null,
        isExpected: v.isExpected,
        coursework: v.coursework,
        descriptionMd: v.descriptionMd,
        isVisible: v.isVisible,
      };
      if (id) {
        const [row] = await db.select({ u: education.updatedAt }).from(education).where(eq(education.id, id));
        if (!row) throw new NotFoundError("Entry not found.");
        checkStamp(row.u, v.expectedUpdatedAt);
        const [u] = await db.update(education).set({ ...values, updatedAt: new Date() }).where(eq(education.id, id)).returning({ u: education.updatedAt });
        return { id, updatedAt: u.u.toISOString() };
      }
      const sortOrder = await nextOrder(db, education);
      const [row] = await db.insert(education).values({ ...values, sortOrder }).returning({ id: education.id });
      return row;
    }
    case "certifications": {
      const v = body as z.infer<typeof certificationBody>;
      const values = {
        name: v.name,
        issuer: v.issuer,
        issueMonth: toMonth(v.issueMonth),
        credentialId: v.credentialId ?? null,
        credentialUrl: v.credentialUrl ?? null,
        description: v.description ?? null,
        isVisible: v.isVisible,
      };
      if (id) {
        const [row] = await db.select({ u: certifications.updatedAt }).from(certifications).where(eq(certifications.id, id));
        if (!row) throw new NotFoundError("Certificate not found.");
        checkStamp(row.u, v.expectedUpdatedAt);
        const [u] = await db.update(certifications).set({ ...values, updatedAt: new Date() }).where(eq(certifications.id, id)).returning({ u: certifications.updatedAt });
        return { id, updatedAt: u.u.toISOString() };
      }
      const sortOrder = await nextOrder(db, certifications);
      const [row] = await db.insert(certifications).values({ ...values, sortOrder }).returning({ id: certifications.id });
      return row;
    }
    case "skill-categories": {
      const v = body as z.infer<typeof skillCategoryBody>;
      const slug = await freeSlug(db, skillCategories, v.slug ?? slugify(v.name), id);
      const values = { name: v.name, slug, isVisible: v.isVisible };
      if (id) {
        const rows = await friendly(
          db.update(skillCategories).set(values).where(eq(skillCategories.id, id)).returning({ id: skillCategories.id }),
          "name",
          "Another category already has this name.",
        );
        if (!rows.length) throw new NotFoundError("Category not found.");
        return { id };
      }
      const sortOrder = await nextOrder(db, skillCategories);
      const [row] = await friendly(
        db.insert(skillCategories).values({ ...values, sortOrder }).returning({ id: skillCategories.id }),
        "name",
        "Another category already has this name.",
      );
      return row;
    }
    case "skills": {
      const v = body as z.infer<typeof skillBody>;
      const [category] = await db.select({ id: skillCategories.id }).from(skillCategories).where(eq(skillCategories.id, v.categoryId));
      if (!category) throw new ValidationError({ categoryId: "Choose a category." });
      const slug = await freeSlug(db, skills, v.slug ?? slugify(v.name), id);
      const values = { name: v.name, slug, categoryId: v.categoryId, url: v.url ?? null, isVisible: v.isVisible };
      const duplicate = "This category already has a skill with this name.";
      if (id) {
        const rows = await friendly(db.update(skills).set(values).where(eq(skills.id, id)).returning({ id: skills.id }), "name", duplicate);
        if (!rows.length) throw new NotFoundError("Skill not found.");
        return { id };
      }
      const sortOrder = await nextOrder(db, skills);
      const [row] = await friendly(db.insert(skills).values({ ...values, sortOrder }).returning({ id: skills.id }), "name", duplicate);
      return row;
    }
  }
}

/* ---------- Delete and reorder ---------- */

class LinkedSkillError extends AppError {
  constructor(linked: string[]) {
    super(409, "CONFLICT", "This skill is used by projects or experience. Delete it anyway to unlink it.", undefined, {
      linked,
    });
  }
}

export async function deleteResource(db: Database, resource: ContentResource, id: string, { unlink = false } = {}) {
  const gone = () => new NotFoundError("Not found.");
  switch (resource) {
    case "experience":
      if (!(await db.delete(experience).where(eq(experience.id, id)).returning({ id: experience.id })).length) throw gone();
      return;
    case "education":
      if (!(await db.delete(education).where(eq(education.id, id)).returning({ id: education.id })).length) throw gone();
      return;
    case "certifications":
      if (!(await db.delete(certifications).where(eq(certifications.id, id)).returning({ id: certifications.id })).length) throw gone();
      return;
    case "skill-categories": {
      const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(skills).where(eq(skills.categoryId, id));
      if (n > 0) throw new ConflictError("Move or delete this category's skills first.");
      if (!(await db.delete(skillCategories).where(eq(skillCategories.id, id)).returning({ id: skillCategories.id })).length) throw gone();
      return;
    }
    case "skills": {
      // FR-077: a linked skill is only deleted when the owner confirms unlinking.
      const usedBy = await db
        .select({ title: projects.title })
        .from(projectSkills)
        .innerJoin(projects, eq(projects.id, projectSkills.projectId))
        .where(eq(projectSkills.skillId, id));
      const usedByExperience = await db
        .select({ role: experience.role, organisation: experience.organisation })
        .from(experienceSkills)
        .innerJoin(experience, eq(experience.id, experienceSkills.experienceId))
        .where(eq(experienceSkills.skillId, id));
      const linked = [...usedBy.map((p) => p.title), ...usedByExperience.map((e) => `${e.role}, ${e.organisation}`)];
      if (linked.length && !unlink) throw new LinkedSkillError(linked);
      await db.transaction(async (tx) => {
        await tx.delete(projectSkills).where(eq(projectSkills.skillId, id));
        await tx.delete(experienceSkills).where(eq(experienceSkills.skillId, id));
        const rows = await tx.delete(skills).where(eq(skills.id, id)).returning({ id: skills.id });
        if (!rows.length) throw gone();
      });
      return;
    }
  }
}

const orderTables = {
  experience,
  education,
  certifications,
  "skill-categories": skillCategories,
  skills,
} as const;

/** Saves the order given (FR-063 pattern). The list must name every row exactly once. */
export async function reorderResource(db: Database, resource: ContentResource, ids: string[]) {
  const table = orderTables[resource];
  if (new Set(ids).size !== ids.length) throw new ValidationError({ ids: "Each item once." });
  const existing = await db.select({ id: table.id }).from(table);
  if (existing.length !== ids.length || !existing.every((r) => ids.includes(r.id))) {
    throw new ValidationError({ ids: "The list changed. Reload and try again." });
  }
  await db.transaction(async (tx) => {
    for (const [index, rowId] of ids.entries()) {
      await tx.update(table).set({ sortOrder: index }).where(eq(table.id, rowId));
    }
  });
}

