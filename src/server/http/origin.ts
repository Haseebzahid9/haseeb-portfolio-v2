import "server-only";

import { OriginMismatchError } from "@/server/errors";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * CSRF defence (SEC-05): every state-changing request must carry an Origin header equal to the site origin.
 * A missing Origin is rejected. Pure so it can be tested without a request object.
 */
export function isAllowedOrigin(method: string, originHeader: string | null, siteUrl: string): boolean {
  if (SAFE_METHODS.has(method.toUpperCase())) return true;
  if (!originHeader) return false;
  try {
    return new URL(originHeader).origin === new URL(siteUrl).origin;
  } catch {
    return false;
  }
}

export function assertSameOriginFor(request: Request, siteUrl: string): void {
  if (!isAllowedOrigin(request.method, request.headers.get("origin"), siteUrl)) {
    throw new OriginMismatchError();
  }
}
