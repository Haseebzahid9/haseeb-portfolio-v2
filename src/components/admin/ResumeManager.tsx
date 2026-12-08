"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson } from "@/components/admin/api";
import { FileDrop } from "@/components/admin/FileDrop";
import { FormMessage } from "@/components/admin/FormControls";
import { uploadFile } from "@/components/admin/MediaManager";
import { RowActions } from "@/components/admin/RowActions";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";

export type ResumeRow = { id: string; label: string; uploadedAt: string; byteSize: number; isCurrent: boolean; downloadFilename: string };

/** Uploads a new CV version, switches which one is current, deletes old ones (FR-090 to FR-092). */
export function ResumeManager({ rows }: { rows: ResumeRow[] }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [filename, setFilename] = useState("");
  const [msg, setMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function upload() {
    if (!file) return setMsg({ tone: "error", text: "Choose a PDF first." });
    setBusy(true);
    setMsg(null);
    const sent = await uploadFile(file, "resume");
    if (!sent.ok) {
      setBusy(false);
      return setMsg({ tone: "error", text: sent.message });
    }
    const result = await sendJson("/api/v1/admin/resumes", "POST", {
      stagingPath: sent.stagingPath,
      label,
      downloadFilename: filename || undefined,
      makeCurrent: true,
    });
    setBusy(false);
    if (!result.ok) {
      setErrors(result.fields);
      return setMsg({ tone: "error", text: result.message });
    }
    setErrors({});
    setFile(null);
    setLabel("");
    setMsg({ tone: "ok", text: "Uploaded and made current." });
    router.refresh();
  }

  return (
    <div className="flex max-w-form flex-col gap-s7">
      <div className="flex flex-col gap-s4 rounded-card border border-rule bg-surface p-s5 shadow-card">
        <h2 className="text-heading">Upload a new version</h2>
        <div className="flex flex-col gap-s2">
          <label htmlFor="resume-file" className="text-label font-medium">
            PDF file (up to 5 MB)
          </label>
          <FileDrop key={rows.length} id="resume-file" accept="application/pdf" hint="One PDF" onFile={setFile} />
        </div>
        <Field label="Label" hint="For example: December 2026" required value={label} error={errors.label} onChange={(e) => setLabel(e.target.value)} />
        <Field label="Download file name" hint="Optional. Default: Haseeb-Raza-Resume.pdf" value={filename} error={errors.downloadFilename} onChange={(e) => setFilename(e.target.value)} />
        <div className="flex flex-wrap items-center gap-s4">
          <Button loading={busy} onClick={upload}>
            Upload resume
          </Button>
          {msg ? <FormMessage tone={msg.tone}>{msg.text}</FormMessage> : null}
        </div>
      </div>
      <div>
        <h2 className="text-heading">Versions</h2>
        {rows.length ? (
          <ul className="mt-s4 flex flex-col gap-s3">
            {rows.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-s4 rounded-card border border-rule bg-surface p-s4 shadow-card">
                <div>
                  <p className="font-medium">
                    {r.label}
                    {r.isCurrent ? ", current" : ""}
                  </p>
                  <p className="text-small text-ink-2">
                    {r.uploadedAt.slice(0, 10)}. {Math.round(r.byteSize / 1024)} KB.
                  </p>
                </div>
                <RowActions
                  actions={[
                    ...(r.isCurrent ? [] : [{ label: "Make current", url: `/api/v1/admin/resumes/${r.id}/make-current`, method: "POST" as const }]),
                    ...(r.isCurrent ? [] : [{ label: "Delete", url: `/api/v1/admin/resumes/${r.id}`, method: "DELETE" as const, confirm: "Delete this version for good?", variant: "danger" as const }]),
                  ]}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-s3 text-body text-ink-2">No resume uploaded yet. The public page shows the local CV file until you upload one.</p>
        )}
      </div>
    </div>
  );
}
