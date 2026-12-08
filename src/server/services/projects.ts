import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { projects, projectSections } from "@/server/db/schema";
import { NotFoundError, PublishBlockedError, ValidationError } from "@/server/errors";

/**
 * Sets the featured list in order (FR-070, API PUT /admin/projects/featured). At most 4 published projects (owner decision v4, Amendment 1).
 * The unique index on featured_order cannot be deferred, so all positions are cleared first inside one
 * transaction and then assigned, which allows any reordering including swaps.
 */
export async function setFeaturedProjects(db: Database, ids: string[]): Promise<void> {
  if (ids.length > 4) throw new ValidationError({ ids: "Feature at most 4 projects." });
  if (new Set(ids).size !== ids.length) throw new ValidationError({ ids: "Each project can be featured once." });

  await db.transaction(async (tx) => {
    if (ids.length > 0) {
      const found = await tx
        .select({ id: projects.id, publication: projects.publication })
        .from(projects)
        .where(inArray(projects.id, ids));
      if (found.length !== ids.length) throw new ValidationError({ ids: "One of these projects does not exist." });
      if (found.some((p) => p.publication !== "published")) {
        throw new ValidationError({ ids: "Only published projects can be featured." });
      }
    }
    await tx.update(projects).set({ isFeatured: false, featuredOrder: null }).where(eq(projects.isFeatured, true));
    for (const [index, id] of ids.entries()) {
      await tx
        .update(projects)
        .set({ isFeatured: true, featuredOrder: index + 1 })
        .where(eq(projects.id, id));
    }
  });
}

/** Rows for the admin project list (FR-059): every state, with what each page still lacks. */
export async function listAdminProjects(db: Database) {
  return db
    .select({
      id: projects.id,
      slug: projects.slug,
      title: projects.title,
      summary: projects.summary,
      publication: projects.publication,
      isFeatured: projects.isFeatured,
      featuredOrder: projects.featuredOrder,
      needsReview: projects.needsReview,
      updatedAt: projects.updatedAt,
      // One each for a summary, a visible section, a cover and a demo or screenshot.
      parts: sql<number>`(case when coalesce(trim(${projects.summary}), '') <> '' then 1 else 0 end)
        + (case when exists (select 1 from project_sections s where s.project_id = projects.id and s.is_visible) then 1 else 0 end)
        + (case when ${projects.coverMediaId} is not null then 1 else 0 end)
        + (case when exists (select 1 from project_media m where m.project_id = projects.id and m.kind in ('demo_video', 'fullpage_screenshot')) then 1 else 0 end)`.mapWith(Number),
    })
    .from(projects)
    .orderBy(asc(projects.sortOrder), desc(projects.updatedAt));
}

/**
 * Publishes or returns a project to draft (FR-066, FR-068). A project needs a title and a summary to go live.
 * The checks are FR-069: a summary, a visible section and a cover image. Unpublishing also removes it from the featured list.
 */
export async function setPublication(db: Database, id: string, target: "published" | "draft") {
  const [row] = await db.select().from(projects).where(eq(projects.id, id));
  if (!row) throw new NotFoundError("Project not found.");
  if (target === "published") {
    const reasons: { code: string; message: string }[] = [];
    if (!row.summary?.trim()) reasons.push({ code: "MISSING_SUMMARY", message: "Add a summary." });
    const [{ visible }] = await db
      .select({ visible: sql<number>`count(*)::int` })
      .from(projectSections)
      .where(and(eq(projectSections.projectId, id), eq(projectSections.isVisible, true)));
    if (!visible) reasons.push({ code: "NO_SECTIONS", message: "Add at least one visible section." });
    if (!row.coverMediaId) reasons.push({ code: "MISSING_COVER", message: "Upload a cover image." });
    if (reasons.length) throw new PublishBlockedError(reasons);
  }
  await db
    .update(projects)
    .set(
      target === "published"
        ? { publication: "published", publishedAt: row.publishedAt ?? new Date() }
        : { publication: "draft", isFeatured: false, featuredOrder: null },
    )
    .where(eq(projects.id, id));
  return { slug: row.slug };
}
