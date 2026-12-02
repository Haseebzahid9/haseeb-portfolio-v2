import "server-only";
import { and, eq } from "drizzle-orm";
import type { Database } from "./client";
import { education, experience, projects, siteSettings, skillCategories, skills } from "./schema";
import { educationSeed, experienceSeed, projectShellsSeed, settingsSeed, skillCategoriesSeed } from "./seed-data";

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

  for (const [index, entry] of experienceSeed.entries()) {
    const exists = await db
      .select({ id: experience.id })
      .from(experience)
      .where(and(eq(experience.role, entry.role), eq(experience.organisation, entry.organisation)));
    if (exists.length === 0) {
      await db.insert(experience).values({ ...entry, employmentType: "internship", sortOrder: index });
    }
  }

  let projectOrder = 0;
  for (const shell of projectShellsSeed) {
    await db
      .insert(projects)
      .values({ slug: shell.slug, title: shell.title, sortOrder: projectOrder++ })
      .onConflictDoNothing({ target: projects.slug });
  }

  for (const setting of settingsSeed) {
    await db.insert(siteSettings).values(setting).onConflictDoNothing({ target: siteSettings.key });
  }

  return { categories: skillCategoriesSeed.length, skills: skillCount };
}
