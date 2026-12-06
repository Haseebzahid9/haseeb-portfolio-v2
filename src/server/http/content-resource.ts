import "server-only";
import { revalidateTag } from "next/cache";
import { contentResources, type ContentResource } from "@/lib/schemas/content";
import { NotFoundError } from "@/server/errors";
import { resourceTags } from "@/server/services/admin-content";

export function resourceOr404(value: string): ContentResource {
  if (!(contentResources as readonly string[]).includes(value)) throw new NotFoundError("Not found.");
  return value as ContentResource;
}

/** FR-078: home, about and projects read these tags. */
export function revalidateResource(resource: ContentResource) {
  for (const tag of resourceTags[resource]) revalidateTag(tag, "max");
}
