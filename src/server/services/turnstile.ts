import "server-only";
import { BadRequestError } from "@/server/errors";

/**
 * Cloudflare Turnstile Siteverify (FR-034). Without a secret the check is skipped outside production only,
 * so a missing key in production fails closed instead of letting spam through.
 */
export async function verifyTurnstile(token: string | undefined, secret: string | undefined, ip: string) {
  if (!secret) {
    if (process.env.NODE_ENV === "production") throw new BadRequestError("The spam check is not configured.");
    return;
  }
  const retry = new BadRequestError("The spam check did not pass. Please try again.");
  if (!token) throw retry;
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(5000),
    });
    const result = (await response.json()) as { success?: boolean };
    if (!result.success) throw retry;
  } catch (error) {
    throw error instanceof BadRequestError ? error : retry;
  }
}
