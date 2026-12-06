import "server-only";
import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { resumes } from "@/server/db/schema";
import { getEnv } from "@/server/env";

export const RESUME_BUCKET = "resumes";
const SIGNED_SECONDS = 10 * 60; // FR-116a

export async function readCurrentResume(db: Database) {
  const [row] = await db.select().from(resumes).where(eq(resumes.isCurrent, true));
  return row ?? null;
}

/** A 10-minute signed URL for the private resume bucket. With `download`, the browser saves it under that name. */
export async function signResume(path: string, download?: string): Promise<string | null> {
  const env = getEnv();
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  const { data, error } = await supabase.storage
    .from(RESUME_BUCKET)
    .createSignedUrl(path, SIGNED_SECONDS, download ? { download } : undefined);
  return error || !data ? null : data.signedUrl;
}
