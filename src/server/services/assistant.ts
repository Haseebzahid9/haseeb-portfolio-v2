import "server-only";
import { and, desc, eq, lt } from "drizzle-orm";
import { assistantAdminSchema, defaultSuggestedQuestions } from "@/lib/schemas/settings";
import type { Database } from "@/server/db/client";
import { assistantMessages, siteSettings } from "@/server/db/schema";
import { NotFoundError } from "@/server/errors";

/** Conversations are kept for 90 days (Addendum 02 section 6, and the privacy page). */
export const RETENTION_DAYS = 90;

export async function readAssistantSettings(db: Database) {
  const [row] = await db.select({ value: siteSettings.value }).from(siteSettings).where(eq(siteSettings.key, "assistant"));
  const parsed = assistantAdminSchema.safeParse(row?.value ?? {});
  const value = parsed.success ? parsed.data : assistantAdminSchema.parse({});
  const questions = value.suggestedQuestions.map((q) => q.text);
  return { enabled: value.enabled, dailyCap: value.dailyCap, questions: questions.length ? questions : defaultSuggestedQuestions };
}

export async function logExchange(db: Database, row: typeof assistantMessages.$inferInsert) {
  await db.insert(assistantMessages).values(row);
}

/** Feedback needs both ids, which only the visitor who asked has. */
export async function setFeedback(db: Database, messageId: string, conversationId: string, value: 1 | -1) {
  const rows = await db
    .update(assistantMessages)
    .set({ feedback: value })
    .where(and(eq(assistantMessages.id, messageId), eq(assistantMessages.conversationId, conversationId)))
    .returning({ id: assistantMessages.id });
  if (!rows.length) throw new NotFoundError("That answer was not found.");
}

export async function listExchanges(db: Database, limit = 100) {
  return db.select().from(assistantMessages).orderBy(desc(assistantMessages.createdAt)).limit(limit);
}

export async function purgeOldExchanges(db: Database, now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - RETENTION_DAYS * 86_400_000);
  const removed = await db
    .delete(assistantMessages)
    .where(lt(assistantMessages.createdAt, cutoff))
    .returning({ id: assistantMessages.id });
  return removed.length;
}
