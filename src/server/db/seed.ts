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

/** Idempotent: running it twice changes nothing. Existing rows are never overwritten, so owner edits survive. */
export async function runSeed(db: Database): Promise<{ categories: number; skills: number }> {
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
        .values({ categoryId: row.id, name, slug, sortOrder: skillOrder++ })
        .onConflictDoNothing({ target: skills.slug });
      skillCount++;
    }
  }

  const hasEducation = await db
    .select({ id: education.id })
    .from(education)
    .where(and(eq(education.degree, educationSeed.degree), eq(education.institution, educationSeed.institution)));
  if (hasEducation.length === 0)
    await db.insert(education).values({ ...educationSeed, coursework: [...educationSeed.coursework] });

  for (const [index, { skills: used, ...entry }] of experienceSeed.entries()) {
    const exists = await db
      .select({ id: experience.id })
      .from(experience)
      .where(and(eq(experience.role, entry.role), eq(experience.organisation, entry.organisation)));
    if (exists.length === 0) {
      const [row] = await db
        .insert(experience)
        .values({ ...entry, employmentType: "internship", sortOrder: index })
        .returning({ id: experience.id });
      for (const [order, slug] of used.entries()) {
        const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.slug, slug));
        await db.insert(experienceSkills).values({ experienceId: row.id, skillId: skill.id, sortOrder: order });
      }
    }
  }

  for (const [index, { sections, skills: used, featured, ...entry }] of projectsSeed.entries()) {
    // Only a newly inserted project gets its section and technologies, so later owner edits survive.
    const [row] = await db
      .insert(projects)
      .values({
        ...entry,
        publication: "published",
        publishedAt: new Date(),
        isFeatured: featured,
        featuredOrder: featured ? index + 1 : null,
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
    if (exists.length === 0) await db.insert(certifications).values({ ...entry, sortOrder: index });
  }

  for (const setting of settingsSeed) {
    await db.insert(siteSettings).values(setting).onConflictDoNothing({ target: siteSettings.key });
  }

  return { categories: skillCategoriesSeed.length, skills: skillCount };
}
