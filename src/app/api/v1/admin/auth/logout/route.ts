import { createSupabaseServerClient } from "@/server/auth/supabase";
import { AuthError } from "@/server/errors";
import { withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";

/** POST /api/v1/admin/auth/logout (FR-056): ends the session server-side and clears the cookies. */
export const POST = withRoute("admin.auth.logout", async (request) => {
  assertSameOrigin(request);
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new AuthError();
  await supabase.auth.signOut();
  return new Response(null, { status: 204 });
});
