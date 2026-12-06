import { revalidateTag } from "next/cache";
import { sectionsPutSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { replaceSections } from "@/server/services/admin-projects";

/** PUT: replace all sections in the order given (FR-062). */
export const PUT = adminRoute<"id">("admin.projects.sections", async (request, { id }) => {
  const { expectedUpdatedAt, items } = await parseBody(sectionsPutSchema, request);
  const result = await replaceSections(getDb(), uuidOr404(id, "Project"), expectedUpdatedAt, items);
  revalidateTag("projects", "max");
  revalidateTag(`project:${result.slug}`, "max");
  return ok({ updatedAt: result.updatedAt });
});
