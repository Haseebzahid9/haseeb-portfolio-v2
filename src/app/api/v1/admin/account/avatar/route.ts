import { avatarSchema } from "@/lib/schemas/account";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { removeAvatar, setAvatar } from "@/server/services/account";

/** POST /api/v1/admin/account/avatar: step 2 of a profile photo upload. */
export const POST = adminRoute("admin.account.avatar", async (request) => {
  const admin = await requireAdmin();
  const body = await parseBody(avatarSchema, request);
  return ok(await setAvatar(admin.userId, body.stagingPath));
});

export const DELETE = adminRoute("admin.account.avatar", async () => {
  const admin = await requireAdmin();
  return ok(await removeAvatar(admin.userId));
});
