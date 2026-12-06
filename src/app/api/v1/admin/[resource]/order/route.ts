import { orderBody } from "@/lib/schemas/content";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { resourceOr404, revalidateResource } from "@/server/http/content-resource";
import { ok, parseBody } from "@/server/http/envelope";
import { reorderResource } from "@/server/services/admin-content";

/** PUT: save a new order (FR-063 pattern). */
export const PUT = adminRoute<"resource">("admin.content.order", async (request, params) => {
  const resource = resourceOr404(params.resource);
  const { ids } = await parseBody(orderBody, request);
  await reorderResource(getDb(), resource, ids);
  revalidateResource(resource);
  return ok({ updated: true });
});
