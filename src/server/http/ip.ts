import "server-only";

import { createHash } from "node:crypto";

/** First address in x-forwarded-for (set by Vercel), else x-real-ip, else a fixed label. */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Salted hash so raw addresses are never stored (NFR-041). */
export function hashValue(value: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}
