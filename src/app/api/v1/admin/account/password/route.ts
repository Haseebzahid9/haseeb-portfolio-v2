import { passwordChangeSchema } from "@/lib/schemas/account";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { createSupabaseServerClient } from "@/server/auth/supabase";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { changePassword } from "@/server/services/account";

/** POST /api/v1/admin/account/password: change the password, then sign out every other session. */
export const POST = adminRoute("admin.account.password", async (request) => {
  const admin = await requireAdmin();
  const body = await parseBody(passwordChangeSchema, request);
  await changePassword(getDb(), admin, body);
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut({ scope: "others" }).catch(() => undefined);
  return ok({ changed: true });
});
