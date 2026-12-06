import { revalidateTag } from "next/cache";
import { mediaCreateSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { getAdminProject } from "@/server/services/admin-projects";
import { addMedia, listMedia } from "@/server/services/media";

export const GET = adminRoute<"id">("admin.media.list", async (_request, { id }) =>
  ok(await listMedia(getDb(), uuidOr404(id, "Project"))),
);

/** POST: step 2, process the staged image and attach it to the project (FR-064). */
export const POST = adminRoute<"id">("admin.media.create", async (request, { id }) => {
  const projectId = uuidOr404(id, "Project");
  const body = await parseBody(mediaCreateSchema, request);
  const result = await addMedia(getDb(), projectId, body);
  const { slug } = await getAdminProject(getDb(), projectId);
  revalidateTag("projects", "max");
  revalidateTag(`project:${slug}`, "max");
  return ok(result, 201);
});
