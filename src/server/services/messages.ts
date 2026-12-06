import "server-only";
import { eq } from "drizzle-orm";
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
