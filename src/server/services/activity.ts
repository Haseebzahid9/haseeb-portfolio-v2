import "server-only";
import { desc, lt } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { adminActivity } from "@/server/db/schema";

export async function recordActivity(db: Database, action: string, target: string) {
  await db.insert(adminActivity).values({ action: action.slice(0, 80), target: target.slice(0, 200) });
}

export async function listActivity(db: Database, limit = 50) {
  return db.select().from(adminActivity).orderBy(desc(adminActivity.createdAt)).limit(limit);
}

export async function purgeOldActivity(db: Database, now = new Date()): Promise<number> {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - 13);
  const removed = await db.delete(adminActivity).where(lt(adminActivity.createdAt, cutoff)).returning({ id: adminActivity.id });
  return removed.length;
}
