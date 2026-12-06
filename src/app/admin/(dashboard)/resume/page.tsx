import { ResumeManager } from "@/components/admin/ResumeManager";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listResumes } from "@/server/services/resume";

export const metadata = { title: "Resume" };
export const instant = false;

export default async function AdminResumePage() {
  await requireAdminPage();
  const rows = await listResumes(getDb());
  return (
    <>
      <h1 className="text-title">Resume</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">The current version is what /resume shows and what Download PDF serves.</p>
      <div className="mt-s6">
        <ResumeManager
          rows={rows.map((r) => ({ id: r.id, label: r.label, uploadedAt: r.uploadedAt.toISOString(), byteSize: r.byteSize, isCurrent: r.isCurrent, downloadFilename: r.downloadFilename }))}
        />
      </div>
    </>
  );
}
