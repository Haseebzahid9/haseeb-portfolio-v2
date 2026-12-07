import { revalidateTag } from "next/cache";
import { siteImageDeleteSchema, siteImageSchema, type ImageTarget } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { imageTags, removeImage, setImage } from "@/server/services/site-images";

const refresh = (target: ImageTarget) => imageTags[target].forEach((tag) => revalidateTag(tag, "max"));

/** POST /api/v1/admin/images: step 2 of a portrait, logo or certificate image upload. */
export const POST = adminRoute("admin.images.set", async (request) => {
  const body = await parseBody(siteImageSchema, request);
  const result = await setImage(getDb(), body);
  refresh(body.target);
  return ok(result);
});

export const DELETE = adminRoute("admin.images.delete", async (request) => {
  const body = await parseBody(siteImageDeleteSchema, request);
  const result = await removeImage(getDb(), body.target, body.id);
  refresh(body.target);
  return ok(result);
});
