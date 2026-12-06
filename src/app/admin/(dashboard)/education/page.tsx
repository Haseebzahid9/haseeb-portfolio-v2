import { ResourceEditor } from "@/components/admin/ResourceEditor";
import { contentSpec } from "@/lib/admin-content-spec";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listResource } from "@/server/services/admin-content";

export const metadata = { title: contentSpec.education.title };
export const instant = false;

/** FR-075. */
export default async function AdminEducationPage() {
  await requireAdminPage();
  const items = await listResource(getDb(), "education");
  return (
    <>
      <h1 className="text-title">{contentSpec.education.title}</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">{contentSpec.education.intro}</p>
      <div className="mt-s6">
        <ResourceEditor resource="education" items={items} />
      </div>
    </>
  );
}
