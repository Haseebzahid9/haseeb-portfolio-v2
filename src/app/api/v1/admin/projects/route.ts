import { revalidateTag } from "next/cache";
import { projectCreateSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { createProject } from "@/server/services/admin-projects";

/** POST /api/v1/admin/projects: a new draft (FR-060). */
export const POST = adminRoute("admin.projects.create", async (request) => {
  const { title } = await parseBody(projectCreateSchema, request);
  const id = await createProject(getDb(), title);
  revalidateTag("projects", "max");
  return ok({ id }, 201);
});
