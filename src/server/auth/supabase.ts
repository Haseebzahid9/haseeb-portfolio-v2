import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getEnv } from "@/server/env";

/**
 * Supabase client bound to the request's cookies (HttpOnly, Secure, SameSite=Lax session, SEC-04).
 * Cookies can only be written in route handlers and server actions, so writes in a server component are ignored;
 * proxy.ts refreshes the session on every admin request instead.
 */
export async function createSupabaseServerClient() {
  // Read cookies first: it defers everything below to request time, so nothing here runs during the build's prerender.
  const cookieStore = await cookies();
  const env = getEnv();
  return createServerClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) cookieStore.set(name, value, options);
        } catch {
          // Called from a server component: nothing to do, the proxy keeps the session fresh.
        }
      },
    },
  });
}
