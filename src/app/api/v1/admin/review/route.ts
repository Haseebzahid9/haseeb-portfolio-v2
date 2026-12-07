import { reviewSchema } from "@/lib/schemas/admin-tools";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { setReview } from "@/server/services/admin-review";

/** POST /api/v1/admin/review: mark one item as reviewed or not (Addendum 02 section 8). */
export const POST = adminRoute("admin.review", async (request) => {
  const { area, id, needsReview } = await parseBody(reviewSchema, request);
  await setReview(getDb(), area, id, needsReview);
  return ok({ needsReview });
});
