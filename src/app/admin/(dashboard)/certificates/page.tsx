import { ResourceEditor } from "@/components/admin/ResourceEditor";
import { contentSpec } from "@/lib/admin-content-spec";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listResource } from "@/server/services/admin-content";

export const metadata = { title: contentSpec.certifications.title };
export const instant = false;

/** FR-117. */
export default async function AdminCertificatesPage() {
  await requireAdminPage();
  const items = await listResource(getDb(), "certifications");
  return (
    <>
      <h1 className="text-title">{contentSpec.certifications.title}</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">{contentSpec.certifications.intro}</p>
      <div className="mt-s6">
        <ResourceEditor resource="certifications" items={items} />
      </div>
    </>
  );
}
