import { createServerClient } from "@supabase/ssr";
import { hardenCookieOptions } from "@/lib/auth-cookies";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase session cookie on admin routes and redirects signed-out visitors to the login page.
 * This is a convenience, not the security boundary: every admin page and handler also calls requireAdmin() (SEC-02).
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;

  let response = NextResponse.next({ request });

  if (url && anonKey) {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list)
            response.cookies.set(name, value, hardenCookieOptions(options, process.env.NODE_ENV === "production"));
        },
      },
    });
    const { data } = await supabase.auth.getUser();

    const isAdminPage = path === "/admin" || path.startsWith("/admin/");
    const isOpenPage = path === "/admin/login" || path === "/admin/forbidden";
    if (isAdminPage && !isOpenPage && !data.user) {
      const login = request.nextUrl.clone();
      login.pathname = "/admin/login";
      login.search = `?next=${encodeURIComponent(path)}`;
      response = NextResponse.redirect(login);
    }
  }

  // SEC-15: admin responses are never indexed or cached.
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/v1/admin/:path*"],
};
