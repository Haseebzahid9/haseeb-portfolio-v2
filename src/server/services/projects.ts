import "server-only";
import { eq, inArray } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { projects } from "@/server/db/schema";
import { ValidationError } from "@/server/errors";

/**
 * Sets the featured list in order (FR-070, API PUT /admin/projects/featured). At most 4 published projects.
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
