import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { hardenCookieOptions } from "@/lib/auth-cookies";
import { getEnv } from "@/server/env";

/**
 * Supabase client bound to the request's cookies (session cookies forced to HttpOnly, SameSite=Lax and Secure in production, SEC-04).
 * Cookies can only be written in route handlers and server actions, so writes in a server component are ignored;
 * proxy.ts refreshes the session on every admin request instead.
 */
export async function createSupabaseServerClient() {
  // Verifying a session reads the clock, so wait for a real request: reading cookies alone still lets a
  // runtime prefetch render past this point.
  await connection();
  const cookieStore = await cookies();
  const env = getEnv();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list)
            cookieStore.set(name, value, hardenCookieOptions(options, process.env.NODE_ENV === "production"));
        } catch {
          // Called from a server component: nothing to do, the proxy keeps the session fresh.
        }
      },
    },
  });
}
