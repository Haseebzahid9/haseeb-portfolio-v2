import { passwordCodeSchema } from "@/lib/schemas/account";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { sendPasswordCode } from "@/server/services/account";

/** POST /api/v1/admin/account/code: check the current password, then email a one-time code. */
export const POST = adminRoute("admin.account.code", async (request) => {
  const admin = await requireAdmin();
  const body = await parseBody(passwordCodeSchema, request);
  await sendPasswordCode(getDb(), admin, body.currentPassword);
  return ok({ sent: true });
});
