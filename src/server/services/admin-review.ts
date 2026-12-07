import "server-only";
import { count, eq } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { certifications, education, experience, projects, siteSettings, skills } from "@/server/db/schema";

const areas = [
  { label: "Projects", href: "/admin/projects", table: projects },
  { label: "Experience", href: "/admin/experience", table: experience },
  { label: "Education", href: "/admin/education", table: education },
  { label: "Skills", href: "/admin/skills", table: skills },
  { label: "Certificates", href: "/admin/certificates", table: certifications },
  { label: "Settings", href: "/admin/settings", table: siteSettings },
] as const;

/** How many items in each area are still drafts the owner has not confirmed (Addendum 02 sections 8 and 9). */
export async function needsReview(db: Database) {
  const rows = await Promise.all(
    areas.map(async ({ label, href, table }) => {
      const [row] = await db.select({ n: count() }).from(table).where(eq(table.needsReview, true));
      return { label, href, count: row.n };
    }),
  );
  return rows.filter((row) => row.count > 0);
}
