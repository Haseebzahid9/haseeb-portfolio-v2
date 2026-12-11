import { connection, NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/server/auth/supabase";

/**
 * Landing point when a signed-in account is not on the allow-list (FR-053). Server components cannot clear
 * cookies, so this route handler ends the session and sends the visitor to the login page with a message.
 */
export async function GET(request: NextRequest) {
  await connection(); // always per request, never prerendered at build
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut().catch(() => undefined);
  const login = new URL("/haseebali1977/login", request.url);
  login.searchParams.set("error", "forbidden");
  return NextResponse.redirect(login);
}
