import { createSupabaseServerClient } from "@/server/auth/supabase";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";

/** POST /api/v1/admin/auth/logout (FR-056): ends the session server-side and clears the cookies. */
export const POST = withRoute("admin.auth.logout", async (request) => {
  assertSameOrigin(request);
  await requireAdmin();
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  return new Response(null, { status: 204 });
});
