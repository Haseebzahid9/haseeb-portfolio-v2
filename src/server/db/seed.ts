import "server-only";
import { and, eq } from "drizzle-orm";
import type { Database } from "./client";
import {
  certifications,
  education,
  experience,
  experienceSkills,
  projects,
  projectSections,
  projectSkills,
  siteSettings,
  skillCategories,
  skills,
} from "./schema";
import {
  certificationsSeed,
  educationSeed,
  experienceSeed,
  projectsSeed,
  settingsSeed,
  skillCategoriesSeed,
} from "./seed-data";

/**
 * Idempotent: running it twice changes nothing. Existing rows are never overwritten, so owner edits survive.
 * Every row it writes is a draft from the CV and the owner's notes, so it starts with needs_review = true
 * (Addendum 02 section 9). With refreshDrafts, settings groups that are still flagged are brought up to date with
 * the draft in code; a group the owner has confirmed (flag cleared) is never touched.
 */
export async function runSeed(
  db: Database,
  { refreshDrafts = false }: { refreshDrafts?: boolean } = {},
): Promise<{ categories: number; skills: number }> {
  let categoryOrder = 0;
  let skillCount = 0;
  for (const category of skillCategoriesSeed) {
    await db
      .insert(skillCategories)
      .values({ name: category.name, slug: category.slug, sortOrder: categoryOrder++ })
      .onConflictDoNothing({ target: skillCategories.slug });
    const [row] = await db
      .select({ id: skillCategories.id })
      .from(skillCategories)
      .where(eq(skillCategories.slug, category.slug));
    let skillOrder = 0;
    for (const [name, slug] of category.skills) {
      await db
        .insert(skills)
        .values({ categoryId: row.id, name, slug, sortOrder: skillOrder++, needsReview: true })
        .onConflictDoNothing({ target: skills.slug });
      skillCount++;
    }
  }

  const hasEducation = await db
    .select({ id: education.id })
    .from(education)
    .where(and(eq(education.degree, educationSeed.degree), eq(education.institution, educationSeed.institution)));
  if (hasEducation.length === 0)
    await db.insert(education).values({ ...educationSeed, coursework: [...educationSeed.coursework], needsReview: true });

  for (const [index, { skills: used, ...entry }] of experienceSeed.entries()) {
    const exists = await db
      .select({ id: experience.id })
      .from(experience)
      .where(and(eq(experience.role, entry.role), eq(experience.organisation, entry.organisation)));
    if (exists.length === 0) {
      const [row] = await db
        .insert(experience)
        .values({ ...entry, employmentType: "internship", sortOrder: index, needsReview: true })
        .returning({ id: experience.id });
      for (const [order, slug] of used.entries()) {
        const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.slug, slug));
        await db.insert(experienceSkills).values({ experienceId: row.id, skillId: skill.id, sortOrder: order });
      }
    }
  }

  // Two plates at most (Addendum 02 section 5.4): the first two featured drafts take positions 1 and 2.
  let featuredCount = 0;
  for (const [index, { sections, skills: used, featured, draft, otherWorkLine, ...entry }] of projectsSeed.entries()) {
    const plate = featured && !draft && featuredCount < 2 ? ++featuredCount : null;
    // Only a newly inserted project gets its section and technologies, so later owner edits survive.
    const [row] = await db
      .insert(projects)
      .values({
        ...entry,
        publication: draft ? "draft" : "published",
        publishedAt: draft ? null : new Date(),
        isFeatured: plate !== null,
        featuredOrder: plate,
        showInOtherWork: otherWorkLine !== null,
        otherWorkLine,
        needsReview: true,
        sortOrder: index,
      })
      .onConflictDoNothing()
      .returning({ id: projects.id });
    if (!row) continue;
    for (const [order, section] of sections.entries()) {
      await db.insert(projectSections).values({ projectId: row.id, ...section, sortOrder: order });
    }
    for (const [order, slug] of used.entries()) {
      const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.slug, slug));
      await db
        .insert(projectSkills)
        .values({ projectId: row.id, skillId: skill.id, isPrimary: order < 4, sortOrder: order });
    }
  }

  for (const [index, entry] of certificationsSeed.entries()) {
    const exists = await db
      .select({ id: certifications.id })
      .from(certifications)
      .where(and(eq(certifications.name, entry.name), eq(certifications.issuer, entry.issuer)));
    if (exists.length === 0) await db.insert(certifications).values({ ...entry, sortOrder: index, needsReview: true });
  }

  for (const setting of settingsSeed) {
    const draftRow = { ...setting, needsReview: true };
    if (refreshDrafts) {
      await db
        .insert(siteSettings)
        .values(draftRow)
        .onConflictDoUpdate({
          target: siteSettings.key,
          set: { value: setting.value, updatedAt: new Date() },
          setWhere: eq(siteSettings.needsReview, true),
        });
    } else {
      await db.insert(siteSettings).values(draftRow).onConflictDoNothing({ target: siteSettings.key });
    }
  }

  return { categories: skillCategoriesSeed.length, skills: skillCount };
}
