import "server-only";
import { and, eq, lt, ne } from "drizzle-orm";
import type { ContactInput } from "@/lib/schemas/contact";
import type { Database } from "@/server/db/client";
import { messages, siteSettings } from "@/server/db/schema";

/** Stores a submission with status unread (FR-036). No IP address, agent or referrer is kept (NFR-041). */
export async function createMessage(db: Database, input: ContactInput) {
  const [row] = await db
    .insert(messages)
    .values({
      name: input.name,
      email: input.email,
      enquiryType: input.enquiryType,
      company: input.company || null,
      body: input.message,
    })
    .returning({ id: messages.id });
  return row.id;
}

export async function setNotification(db: Database, id: string, status: "sent" | "failed", error?: string) {
  await db
    .update(messages)
    .set({ notificationStatus: status, notificationError: error ? error.slice(0, 500) : null })
    .where(eq(messages.id, id));
}

/** The private address notifications go to. Never part of the public settings read model. */
export async function readNotificationEmail(db: Database): Promise<string | null> {
  const [row] = await db.select({ value: siteSettings.value }).from(siteSettings).where(eq(siteSettings.key, "contact"));
  const email = (row?.value as { notificationEmail?: string } | undefined)?.notificationEmail;
  return email ?? null;
}

/** Messages are kept for 18 months, unless archived or marked to keep (FR-085, and the privacy page). */
export const MESSAGE_RETENTION_MONTHS = 18;

export async function purgeOldMessages(db: Database, now = new Date()): Promise<number> {
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - MESSAGE_RETENTION_MONTHS);
  const gone = await db
    .delete(messages)
    .where(and(lt(messages.createdAt, cutoff), ne(messages.status, "archived"), eq(messages.keep, false)))
    .returning({ id: messages.id });
  return gone.length;
}
