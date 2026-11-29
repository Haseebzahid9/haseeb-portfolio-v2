import "server-only";
import { eq } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { adminUsers } from "@/server/db/schema";

/** Allow-list lookup (FR-053, SEC-02): a Supabase user is an admin only if their id is in admin_users. */
export async function findAdminByUserId(db: Database, userId: string) {
  const rows = await db.select().from(adminUsers).where(eq(adminUsers.userId, userId)).limit(1);
  return rows[0] ?? null;
}

/** One-off use from scripts/add-admin.ts. Idempotent. */
export async function addAdmin(db: Database, userId: string, email: string) {
  await db.insert(adminUsers).values({ userId, email }).onConflictDoNothing();
}
