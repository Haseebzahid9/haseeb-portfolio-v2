import { contentBodies } from "@/lib/schemas/content";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { resourceOr404, revalidateResource } from "@/server/http/content-resource";
import { ok, parseBody } from "@/server/http/envelope";
import { listResource, saveResource } from "@/server/services/admin-content";

/** GET /api/v1/admin/{experience|education|certifications|skill-categories|skills}: all rows, hidden ones too. */
export const GET = adminRoute<"resource">("admin.content.list", async (_request, params) =>
  ok(await listResource(getDb(), resourceOr404(params.resource))),
);

/** POST: create (FR-073, FR-075 to FR-077, FR-117). */
export const POST = adminRoute<"resource">("admin.content.create", async (request, params) => {
  const resource = resourceOr404(params.resource);
  const body = await parseBody(contentBodies[resource] as never, request);
  const row = await saveResource(getDb(), resource, body);
  revalidateResource(resource);
  return ok(row, 201);
});
