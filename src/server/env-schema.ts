// Deliberate exception to the server-only rule: scripts/check-env.ts loads this file during the build.
import { z } from "zod";

/**
 * Environment variables required by the P0 build (SYSTEM_ARCHITECTURE section 13).
 * Variables for later phases (Turnstile, Resend, GitHub, assistant) are added with the feature that needs them.
 * No server-only import here so the build-time check script can load this file.
 */
export const envSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  DATABASE_URL: z.string().min(1).startsWith("postgres"),
  IP_HASH_SALT: z.string().min(16),
  CRON_SECRET: z.string().min(16),
  // Phase 6. Optional so the site runs without them: no Turnstile key skips the check outside production,
  // and no Resend key leaves the notification marked failed while the message is still stored (FR-037).
  TURNSTILE_SECRET_KEY: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  NOTIFY_FROM_EMAIL: z.string().min(3).optional(),
});

export type Env = z.infer<typeof envSchema>;

/** Returns the parsed env, or a list of problems naming each variable. Never includes values. */
export function parseEnv(
  source: Record<string, string | undefined>,
): { ok: true; env: Env } | { ok: false; problems: string[] } {
  const result = envSchema.safeParse(source);
  if (result.success) return { ok: true, env: result.data };
  const problems = result.error.issues.map((i) => `${String(i.path[0] ?? "env")}: ${i.message}`);
  return { ok: false, problems };
}
