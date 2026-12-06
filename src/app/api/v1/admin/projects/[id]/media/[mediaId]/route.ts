import { revalidateTag } from "next/cache";
import { mediaPatchSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { getAdminProject } from "@/server/services/admin-projects";
import { deleteMedia, patchMedia } from "@/server/services/media";

const revalidate = async (projectId: string) => {
  const { slug } = await getAdminProject(getDb(), projectId);
  revalidateTag("projects", "max");
  revalidateTag(`project:${slug}`, "max");
};

/** PATCH: alt text, caption, long description, annotations, kind, cover (FR-065). */
export const PATCH = adminRoute<"id" | "mediaId">("admin.media.patch", async (request, params) => {
  const projectId = uuidOr404(params.id, "Project");
  const patch = await parseBody(mediaPatchSchema, request);
  const result = await patchMedia(getDb(), projectId, uuidOr404(params.mediaId, "Image"), patch);
  await revalidate(projectId);
  return ok(result);
});

export const DELETE = adminRoute<"id" | "mediaId">("admin.media.delete", async (_request, params) => {
  const projectId = uuidOr404(params.id, "Project");
  const result = await deleteMedia(getDb(), projectId, uuidOr404(params.mediaId, "Image"));
  await revalidate(projectId);
  return ok(result);
});
