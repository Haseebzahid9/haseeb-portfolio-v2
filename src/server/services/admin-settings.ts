import "server-only";
import { eq } from "drizzle-orm";
import { adminSettingSchemas, type AdminSettingKey } from "@/lib/schemas/settings";
import type { Database } from "@/server/db/client";
import { siteSettings } from "@/server/db/schema";
import { ConflictError, ValidationError } from "@/server/errors";

export async function readAdminSetting(db: Database, key: AdminSettingKey) {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.key, key));
  return { value: (row?.value ?? {}) as Record<string, unknown>, updatedAt: row?.updatedAt.toISOString() ?? null };
}

/**
 * Replaces one group (FR-086 to FR-089). The value is validated against that group's schema and unknown keys are
 * dropped. `expectedUpdatedAt` is null for a group that was never saved; otherwise it must match, or the save is
 * refused so one edit cannot silently overwrite another.
 */
export async function writeAdminSetting(
  db: Database,
  key: AdminSettingKey,
  value: unknown,
  expectedUpdatedAt: string | null,
  userId: string,
) {
  const parsed = adminSettingSchemas[key].safeParse(value);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const name = issue.path.join(".") || "value";
      if (!(name in fields)) fields[name] = issue.message;
    }
    throw new ValidationError(fields);
  }
  return db.transaction(async (tx) => {
    const [row] = await tx.select().from(siteSettings).where(eq(siteSettings.key, key)).for("update");
    const current = row?.updatedAt.toISOString() ?? null;
    if (current !== expectedUpdatedAt) throw new ConflictError();
    const [saved] = await tx
      .insert(siteSettings)
      .values({ key, value: parsed.data, updatedAt: new Date(), updatedBy: userId })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: { value: parsed.data, updatedAt: new Date(), updatedBy: userId },
      })
      .returning({ updatedAt: siteSettings.updatedAt });
    return { updatedAt: saved.updatedAt.toISOString() };
  });
}
