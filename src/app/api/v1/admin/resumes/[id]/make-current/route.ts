import { revalidateTag } from "next/cache";
import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok } from "@/server/http/envelope";
import { makeCurrent } from "@/server/services/resume";

export const POST = adminRoute<"id">("admin.resumes.current", async (_request, { id }) => {
  await makeCurrent(getDb(), uuidOr404(id, "Resume"));
  revalidateTag("settings", "max");
  return ok({ updated: true });
});
