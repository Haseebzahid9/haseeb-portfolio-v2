import "server-only";
import type { Database } from "@/server/db/client";
import { systemHeartbeat } from "@/server/db/schema";

/**
 * Touches the single heartbeat row so the free Supabase project sees activity and is not paused
 * (RK-09, NFR-049, DATABASE_SCHEMA 3.15). Returns the time written.
 */
export async function beat(db: Database, now = new Date()): Promise<Date> {
  const [row] = await db
    .insert(systemHeartbeat)
    .values({ id: 1, beatAt: now })
    .onConflictDoUpdate({ target: systemHeartbeat.id, set: { beatAt: now } })
    .returning({ beatAt: systemHeartbeat.beatAt });
  return row.beatAt;
}
