import { revalidateTag } from "next/cache";
import { projectDeleteSchema, projectPatchSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { deleteProject, getAdminProject, updateProject } from "@/server/services/admin-projects";

const revalidate = (...slugs: string[]) => {
  revalidateTag("projects", "max");
  for (const slug of new Set(slugs)) revalidateTag(`project:${slug}`, "max");
};

export const GET = adminRoute<"id">("admin.projects.get", async (_request, { id }) =>
  ok(await getAdminProject(getDb(), uuidOr404(id, "Project"))),
);

/** PATCH: update details with optimistic concurrency (FR-061). */
export const PATCH = adminRoute<"id">("admin.projects.patch", async (request, { id }) => {
  const patch = await parseBody(projectPatchSchema, request);
  const result = await updateProject(getDb(), uuidOr404(id, "Project"), patch);
  revalidate(result.oldSlug, result.slug);
  return ok({ slug: result.slug, updatedAt: result.updatedAt });
});

/** DELETE: needs the title typed back (FR-071). */
export const DELETE = adminRoute<"id">("admin.projects.delete", async (request, { id }) => {
  const { confirmTitle } = await parseBody(projectDeleteSchema, request);
  const { slug } = await deleteProject(getDb(), uuidOr404(id, "Project"), confirmTitle);
  revalidate(slug);
  return ok({ deleted: true });
});
