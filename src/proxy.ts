import { createServerClient } from "@supabase/ssr";
import { hardenCookieOptions } from "@/lib/auth-cookies";
import { adminCsp } from "@/lib/csp";
import { heroSeenScript } from "@/lib/hero";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase session cookie on admin routes and sends signed-out visitors to the homepage. The owner area lives at /haseebali1977; /admin does not exist.
 * This is a convenience, not the security boundary: every admin page and handler also calls requireAdmin() (SEC-02).
 */
let heroHash: Promise<string> | undefined;
/** sha256 of the hand-written inline script in the root layout, so the admin policy can allow exactly it. */
const hashOfHeroScript = () =>
  (heroHash ??= crypto.subtle
    .digest("SHA-256", new TextEncoder().encode(heroSeenScript))
    .then((buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)))));

export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const path = request.nextUrl.pathname;

  // NFR-034: a fresh nonce per admin request. Next.js reads it from the request's CSP header and stamps its scripts.
  const nonce = btoa(crypto.randomUUID());
  const csp = adminCsp({
    supabaseUrl: url,
    dev: process.env.NODE_ENV !== "production",
    https: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"),
    nonce,
    hashes: [await hashOfHeroScript()],
  });
  request.headers.set("Content-Security-Policy", csp);
  request.headers.set("x-nonce", nonce);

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

    const isAdminPage = path === "/haseebali1977" || path.startsWith("/haseebali1977/");
    const isOpenPage = path === "/haseebali1977/login" || path === "/haseebali1977/forbidden";
    if (isAdminPage && !isOpenPage && !data.user) {
      // Signed-out visitors learn nothing about this area: they land on the homepage.
      response = NextResponse.redirect(new URL("/", request.url));
    }
  }

  response.headers.set("Content-Security-Policy", csp);
  // SEC-15: admin responses are never indexed or cached.
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export const config = {
  matcher: ["/haseebali1977/:path*", "/api/v1/admin/:path*"],
};
