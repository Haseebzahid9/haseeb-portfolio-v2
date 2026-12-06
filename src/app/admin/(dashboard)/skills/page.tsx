import { ResourceEditor } from "@/components/admin/ResourceEditor";
import { contentSpec } from "@/lib/admin-content-spec";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listResource } from "@/server/services/admin-content";

export const metadata = { title: "Skills" };
export const instant = false;

/** Skill groups and skills (FR-076, FR-077). */
export default async function AdminSkillsPage() {
  await requireAdminPage();
  const db = getDb();
  const [categories, skills] = await Promise.all([listResource(db, "skill-categories"), listResource(db, "skills")]);
  const groupOptions = (categories as { id: string; name: string }[]).map((c) => ({ value: c.id, label: c.name }));
  const groupName = new Map(groupOptions.map((g) => [g.value, g.label]));
  return (
    <>
      <h1 className="text-title">Skills</h1>
      <section aria-labelledby="groups-heading" className="mt-s6">
        <h2 id="groups-heading" className="text-heading">
          {contentSpec["skill-categories"].title}
        </h2>
        <p className="mt-s2 mb-s5 max-w-reading text-body text-ink-2">{contentSpec["skill-categories"].intro}</p>
        <ResourceEditor resource="skill-categories" items={categories} />
      </section>
      <section aria-labelledby="skills-heading" className="mt-s8">
        <h2 id="skills-heading" className="text-heading">
          {contentSpec.skills.title}
        </h2>
        <p className="mt-s2 mb-s5 max-w-reading text-body text-ink-2">
          {contentSpec.skills.intro} Listed by group; order within a group is what the site shows.
        </p>
        <ResourceEditor
          resource="skills"
          items={(skills as unknown as { id: string; name: string; categoryId: string }[]).map((s) => ({ ...s, group: groupName.get(s.categoryId) }))}
          context={{ options: { categoryId: groupOptions } }}
        />
      </section>
    </>
  );
}
