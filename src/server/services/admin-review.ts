import "server-only";
import { asc, count, eq } from "drizzle-orm";
import { z } from "zod";
import { settingsSpec } from "@/lib/admin-settings-spec";
import type { ReviewArea } from "@/lib/schemas/admin-tools";
import type { Database } from "@/server/db/client";
import { certifications, education, experience, projects, siteSettings, skills } from "@/server/db/schema";
import { NotFoundError } from "@/server/errors";

const areas = [
  { area: "projects", label: "Projects", href: "/haseebali1977/projects", table: projects, name: projects.title },
  { area: "experience", label: "Experience", href: "/haseebali1977/experience", table: experience, name: experience.organisation },
  { area: "education", label: "Education", href: "/haseebali1977/education", table: education, name: education.institution },
  { area: "skills", label: "Skills", href: "/haseebali1977/skills", table: skills, name: skills.name },
  { area: "certificates", label: "Certificates", href: "/haseebali1977/certificates", table: certifications, name: certifications.name },
] as const;

/** How many items in each area are still drafts the owner has not confirmed (Addendum 02 sections 8 and 9). */
export async function needsReview(db: Database) {
  const rows = await Promise.all(
    [...areas, { label: "Settings", href: "/haseebali1977/settings", table: siteSettings }].map(async ({ label, href, table }) => {
      const [row] = await db.select({ n: count() }).from(table).where(eq(table.needsReview, true));
      return { label, href, count: row.n };
    }),
  );
  return rows.filter((row) => row.count > 0);
}

export type ReviewItem = { id: string; name: string; href: string; needsReview: boolean };

const groupTitle = (key: string) => (settingsSpec as Record<string, { title: string }>)[key]?.title ?? key;

/** Every item with its review flag, by area. */
export async function reviewList(db: Database) {
  const content = await Promise.all(
    areas.map(async ({ area, label, href, table, name }) => {
      const rows = await db
        .select({ id: table.id, name, needsReview: table.needsReview })
        .from(table)
        .orderBy(asc(name));
      const items: ReviewItem[] = rows.map((row) => ({ ...row, href: area === "projects" ? `${href}/${row.id}` : href }));
      return { area: area as ReviewArea, label, items };
    }),
  );
  const settings = await db
    .select({ key: siteSettings.key, needsReview: siteSettings.needsReview })
    .from(siteSettings)
    .orderBy(asc(siteSettings.key));
  const items = settings.map((row) => ({
    id: row.key,
    name: groupTitle(row.key),
    href: row.key in settingsSpec ? `/haseebali1977/settings/${row.key}` : "/haseebali1977/settings",
    needsReview: row.needsReview,
  }));
  return [...content, { area: "settings" as ReviewArea, label: "Settings", items }];
}

export async function setReview(db: Database, area: ReviewArea, id: string, value: boolean) {
  const found = areas.find((entry) => entry.area === area);
  let changed: unknown[] = [];
  if (!found) {
    changed = await db
      .update(siteSettings)
      .set({ needsReview: value })
      .where(eq(siteSettings.key, id as typeof siteSettings.$inferSelect.key))
      .returning({ key: siteSettings.key });
  } else if (z.uuid().safeParse(id).success) {
    changed = await db.update(found.table).set({ needsReview: value }).where(eq(found.table.id, id)).returning({ id: found.table.id });
  }
  if (!changed.length) throw new NotFoundError("Item not found.");
}
