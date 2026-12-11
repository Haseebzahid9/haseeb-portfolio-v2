import "server-only";
import { desc, ilike, or } from "drizzle-orm";
import type { SearchHit } from "@/lib/schemas/admin-tools";
import type { Database } from "@/server/db/client";
import { certifications, education, experience, messages, projects, skills } from "@/server/db/schema";

const EACH = 5;

/** Finds content and messages by name for the admin command palette. */
export async function adminSearch(db: Database, query: string): Promise<SearchHit[]> {
  // The wildcard characters are matched as typed.
  const like = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  const [p, x, e, s, c, m] = await Promise.all([
    db.select({ id: projects.id, name: projects.title }).from(projects).where(ilike(projects.title, like)).limit(EACH),
    db
      .select({ name: experience.organisation, role: experience.role })
      .from(experience)
      .where(or(ilike(experience.organisation, like), ilike(experience.role, like)))
      .limit(EACH),
    db
      .select({ name: education.institution })
      .from(education)
      .where(or(ilike(education.institution, like), ilike(education.degree, like)))
      .limit(EACH),
    db.select({ name: skills.name }).from(skills).where(ilike(skills.name, like)).limit(EACH),
    db
      .select({ name: certifications.name })
      .from(certifications)
      .where(or(ilike(certifications.name, like), ilike(certifications.issuer, like)))
      .limit(EACH),
    db
      .select({ id: messages.id, name: messages.name })
      .from(messages)
      .where(or(ilike(messages.name, like), ilike(messages.company, like), ilike(messages.body, like)))
      .orderBy(desc(messages.createdAt))
      .limit(EACH),
  ]);
  return [
    ...p.map((row) => ({ kind: "Project", label: row.name, href: `/haseebali1977/projects/${row.id}` })),
    ...x.map((row) => ({ kind: "Experience", label: `${row.role}, ${row.name}`, href: "/haseebali1977/experience" })),
    ...e.map((row) => ({ kind: "Education", label: row.name, href: "/haseebali1977/education" })),
    ...s.map((row) => ({ kind: "Skill", label: row.name, href: "/haseebali1977/skills" })),
    ...c.map((row) => ({ kind: "Certificate", label: row.name, href: "/haseebali1977/certificates" })),
    ...m.map((row) => ({ kind: "Message", label: row.name, href: `/haseebali1977/messages/${row.id}` })),
  ];
}
