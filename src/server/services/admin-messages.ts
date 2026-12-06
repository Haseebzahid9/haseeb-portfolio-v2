import "server-only";
import { and, desc, eq, sql } from "drizzle-orm";
import type { MessagePatch } from "@/lib/schemas/admin";
import type { Database } from "@/server/db/client";
import { messages } from "@/server/db/schema";
import { NotFoundError } from "@/server/errors";

export type MessageStatusFilter = "unread" | "read" | "archived" | "all";

/** Newest first. Lists omit the body; the detail page reads it (FR-080). */
export async function listMessages(db: Database, status: MessageStatusFilter = "all", limit = 50) {
  return db
    .select({
      id: messages.id,
      name: messages.name,
      email: messages.email,
      enquiryType: messages.enquiryType,
      company: messages.company,
      status: messages.status,
      keep: messages.keep,
      notificationStatus: messages.notificationStatus,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(status === "all" ? undefined : eq(messages.status, status))
    .orderBy(desc(messages.createdAt))
    .limit(limit);
}

export async function unreadCount(db: Database): Promise<number> {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(messages).where(eq(messages.status, "unread"));
  return row.n;
}

/** Opening a message marks it read (FR-081). Archived messages stay archived. */
export async function readMessage(db: Database, id: string) {
  const [row] = await db.select().from(messages).where(eq(messages.id, id));
  if (!row) throw new NotFoundError("Message not found.");
  if (row.status === "unread") {
    await db.update(messages).set({ status: "read", readAt: new Date() }).where(eq(messages.id, id));
    return { ...row, status: "read" as const };
  }
  return row;
}

export async function updateMessage(db: Database, id: string, patch: MessagePatch) {
  const set: Partial<typeof messages.$inferInsert> = {};
  if (patch.keep !== undefined) set.keep = patch.keep;
  if (patch.status) {
    set.status = patch.status;
    set.readAt = patch.status === "unread" ? null : new Date();
    set.archivedAt = patch.status === "archived" ? new Date() : null;
  }
  const rows = await db.update(messages).set(set).where(eq(messages.id, id)).returning({ id: messages.id });
  if (!rows.length) throw new NotFoundError("Message not found.");
}

export async function deleteMessage(db: Database, id: string) {
  const rows = await db
    .delete(messages)
    .where(and(eq(messages.id, id)))
    .returning({ id: messages.id });
  if (!rows.length) throw new NotFoundError("Message not found.");
}
