import { ResumeManager } from "@/components/admin/ResumeManager";
import { ResumeViewer } from "@/components/public/ResumeViewer";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listResumes, signResume } from "@/server/services/resume";

export const metadata = { title: "Resume" };
export const instant = false;

export default async function AdminResumePage() {
  await requireAdminPage();
  const rows = await listResumes(getDb());
  const current = rows.find((r) => r.isCurrent);
  const url = current ? await signResume(current.storagePath).catch(() => null) : null;
  return (
    <>
      <h1 className="text-title">Resume</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">The current version is what /resume shows and what Download PDF serves.</p>
      <div className="mt-s6">
        <ResumeManager
          rows={rows.map((r) => ({ id: r.id, label: r.label, uploadedAt: r.uploadedAt.toISOString(), byteSize: r.byteSize, isCurrent: r.isCurrent, downloadFilename: r.downloadFilename }))}
        />
      </div>
      {url ? (
        <section aria-labelledby="preview-heading" className="mt-s7">
          <h2 id="preview-heading" className="text-heading">
            What visitors see
          </h2>
          <div className="mt-s5">
            <ResumeViewer url={url} />
          </div>
        </section>
      ) : null}
    </>
  );
}
