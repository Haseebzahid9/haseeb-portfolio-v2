import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getEnv } from "@/server/env";

export const BUCKETS = { media: "media", staging: "media-staging", resumes: "resumes", site: "site" } as const;

/** Storage client with the service role. Server only: it bypasses every storage policy (SEC-07). */
export function getStorage() {
  const env = getEnv();
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  }).storage;
}
