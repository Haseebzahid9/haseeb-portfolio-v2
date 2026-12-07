import { revalidateTag } from "next/cache";
import { demoVideoSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { getAdminProject } from "@/server/services/admin-projects";
import { addDemoVideo } from "@/server/services/media";

/** POST: step 2, check the staged video and attach it to the project (Addendum 02 section 8). */
export const POST = adminRoute<"id">("admin.media.video", async (request, { id }) => {
  const projectId = uuidOr404(id, "Project");
  const body = await parseBody(demoVideoSchema, request);
  const result = await addDemoVideo(getDb(), projectId, body);
  const { slug } = await getAdminProject(getDb(), projectId);
  revalidateTag("projects", "max");
  revalidateTag(`project:${slug}`, "max");
  return ok(result, 201);
});
