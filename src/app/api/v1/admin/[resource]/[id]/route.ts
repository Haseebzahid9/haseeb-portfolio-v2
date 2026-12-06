import { contentBodies } from "@/lib/schemas/content";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { resourceOr404, revalidateResource } from "@/server/http/content-resource";
import { ok, parseBody } from "@/server/http/envelope";
import { deleteResource, saveResource } from "@/server/services/admin-content";

/** PATCH: replace one row's fields. Rows with a version stamp refuse stale saves (409). */
export const PATCH = adminRoute<"resource" | "id">("admin.content.update", async (request, params) => {
  const resource = resourceOr404(params.resource);
  const body = await parseBody(contentBodies[resource] as never, request);
  const row = await saveResource(getDb(), resource, body, uuidOr404(params.id));
  revalidateResource(resource);
  return ok(row);
});

/** DELETE. A linked skill needs ?unlink=true; a category must be empty (FR-077). */
export const DELETE = adminRoute<"resource" | "id">("admin.content.delete", async (request, params) => {
  const resource = resourceOr404(params.resource);
  const unlink = new URL(request.url).searchParams.get("unlink") === "true";
  await deleteResource(getDb(), resource, uuidOr404(params.id), { unlink });
  revalidateResource(resource);
  return ok({ deleted: true });
});
