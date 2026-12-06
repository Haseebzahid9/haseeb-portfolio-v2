import { uploadRequestSchema } from "@/lib/schemas/admin";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { requestUpload } from "@/server/services/media";

/** POST /api/v1/admin/uploads: step 1, a signed URL into private staging (SYSTEM_ARCHITECTURE section 8). */
export const POST = adminRoute("admin.uploads.request", async (request) => {
  const body = await parseBody(uploadRequestSchema, request);
  return ok(await requestUpload(body));
});
