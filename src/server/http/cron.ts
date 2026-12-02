import "server-only";

import { timingSafeEqual } from "node:crypto";

/**
 * Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` (API section 2, cron endpoints).
 * Constant-time comparison so the secret cannot be guessed byte by byte from response timing.
 */
export function isCronAuthorized(authorizationHeader: string | null, secret: string): boolean {
  if (!authorizationHeader || !secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(authorizationHeader);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
