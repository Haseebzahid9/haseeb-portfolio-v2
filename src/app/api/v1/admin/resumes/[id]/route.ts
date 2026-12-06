import { getDb } from "@/server/db/client";
import { adminRoute, uuidOr404 } from "@/server/http/admin-route";
import { ok } from "@/server/http/envelope";
import { deleteResume } from "@/server/services/resume";

/** DELETE: a version that is not current (FR-092). */
export const DELETE = adminRoute<"id">("admin.resumes.delete", async (_request, { id }) => {
  await deleteResume(getDb(), uuidOr404(id, "Resume"));
  return ok({ deleted: true });
});
