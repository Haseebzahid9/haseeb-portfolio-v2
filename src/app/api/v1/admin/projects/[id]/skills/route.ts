import { revalidateTag } from "next/cache";
import { skillsPutSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { replaceSkills } from "@/server/services/admin-projects";

/** PUT: replace the project's technologies (FR-061). */
export const PUT = adminRoute<"id">("admin.projects.skills", async (request, { id }) => {
  const { items } = await parseBody(skillsPutSchema, request);
  const { slug } = await replaceSkills(getDb(), uuidOr404(id, "Project"), items);
  for (const tag of ["projects", "skills", `project:${slug}`]) revalidateTag(tag, "max");
  return ok({ updated: true });
});
