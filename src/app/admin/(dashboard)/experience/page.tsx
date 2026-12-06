import { ResourceEditor } from "@/components/admin/ResourceEditor";
import { contentSpec } from "@/lib/admin-content-spec";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listResource } from "@/server/services/admin-content";
import { listSkillsByCategory } from "@/server/services/admin-projects";

export const metadata = { title: "Experience" };
export const instant = false;

/** FR-073, FR-074. */
export default async function AdminExperiencePage() {
  await requireAdminPage();
  const db = getDb();
  const [items, skillGroups] = await Promise.all([listResource(db, "experience"), listSkillsByCategory(db)]);
  return (
    <>
      <h1 className="text-title">{contentSpec.experience.title}</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">{contentSpec.experience.intro}</p>
      <div className="mt-s6">
        <ResourceEditor resource="experience" items={items} context={{ skillGroups }} />
      </div>
    </>
  );
}
