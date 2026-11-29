import "server-only";
import { and, eq, sql } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { rateLimitBuckets } from "@/server/db/schema";
import { RateLimitError } from "@/server/errors";

/** Fixed windows aligned to the clock (DATABASE_SCHEMA 3.14). */
export function windowStart(now: Date, windowSeconds: number): Date {
  const ms = windowSeconds * 1000;
  return new Date(Math.floor(now.getTime() / ms) * ms);
}

export type Limit = { limit: number; windowSeconds: number };

/** Hits recorded so far in the current window for this key. */
export async function currentCount(
  db: Database,
  key: string,
  windowSeconds: number,
  now = new Date(),
): Promise<number> {
  const rows = await db
    .select({ count: rateLimitBuckets.count })
    .from(rateLimitBuckets)
    .where(and(eq(rateLimitBuckets.key, key), eq(rateLimitBuckets.windowStart, windowStart(now, windowSeconds))));
  return rows[0]?.count ?? 0;
}

/** Records one hit and returns the new count. One atomic upsert, so concurrent requests cannot lose a count. */
export async function recordHit(db: Database, key: string, windowSeconds: number, now = new Date()): Promise<number> {
  const start = windowStart(now, windowSeconds);
  const expiresAt = new Date(start.getTime() + windowSeconds * 1000);
  const rows = await db
    .insert(rateLimitBuckets)
    .values({ key, windowStart: start, count: 1, expiresAt })
    .onConflictDoUpdate({
      target: [rateLimitBuckets.key, rateLimitBuckets.windowStart],
      set: { count: sql`${rateLimitBuckets.count} + 1` },
    })
    .returning({ count: rateLimitBuckets.count });
  return rows[0].count;
}

/** Throws RateLimitError (429 with Retry-After) when the window is already full. Does not record a hit. */
export async function assertWithinLimit(db: Database, key: string, { limit, windowSeconds }: Limit, now = new Date()) {
  const count = await currentCount(db, key, windowSeconds, now);
  if (count >= limit) {
    const windowEnd = windowStart(now, windowSeconds).getTime() + windowSeconds * 1000;
    throw new RateLimitError((windowEnd - now.getTime()) / 1000);
  }
}

/** Deletes expired buckets (retention job, DEP-05). Returns how many rows were removed. */
export async function purgeExpiredBuckets(db: Database, now = new Date()): Promise<number> {
  const rows = await db
    .delete(rateLimitBuckets)
    .where(sql`${rateLimitBuckets.expiresAt} < ${now.toISOString()}`)
    .returning({ key: rateLimitBuckets.key });
  return rows.length;
}
