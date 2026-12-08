"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { sendJson } from "@/components/admin/api";
import { FileDrop } from "@/components/admin/FileDrop";
import { FormMessage } from "@/components/admin/FormControls";
import { uploadFile } from "@/components/admin/MediaManager";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";
import { imageUrl, siteImageUrl } from "@/lib/media";
import type { ImageTarget } from "@/lib/schemas/admin";

/** One picture belonging to an item: upload, replace or remove. */
export function ImageSlot({
  target,
  id,
  label,
  base,
  initialAlt,
  onStamp,
}: {
  target: ImageTarget;
  id?: string;
  label: string;
  base: string | null;
  initialAlt?: string;
  onStamp?: (stamp: string | null) => void;
}) {
  const router = useRouter();
  const inputId = useId();
  const [current, setCurrent] = useState(base);
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState(initialAlt ?? "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const certificate = target === "certificate-image";

  function finish(result: { base: string | null; updatedAt: string | null }) {
    setCurrent(result.base);
    setFile(null);
    if (result.updatedAt) onStamp?.(result.updatedAt);
    router.refresh();
  }

  async function upload() {
    if (!file) return setError("Choose an image first.");
    setBusy("upload");
    setError("");
    const sent = await uploadFile(file, "project-media");
    if (!sent.ok) {
      setBusy("");
      return setError(sent.message);
    }
    const result = await sendJson<{ base: string | null; updatedAt: string | null }>("/api/v1/admin/images", "POST", {
      target,
      id,
      stagingPath: sent.stagingPath,
      alt: certificate ? alt : undefined,
    });
    setBusy("");
    if (!result.ok) return setError(result.fields.file ?? result.fields.alt ?? result.message);
    finish(result.data);
  }

  async function remove() {
    if (!window.confirm("Remove this picture?")) return;
    setBusy("remove");
    setError("");
    const result = await sendJson<{ base: string | null; updatedAt: string | null }>("/api/v1/admin/images", "DELETE", { target, id });
    setBusy("");
    if (!result.ok) return setError(result.message);
    finish(result.data);
  }

  return (
    <div className="mt-s4 flex flex-col items-start gap-s3 rounded-card border border-rule bg-surface p-s4 shadow-card">
      <label htmlFor={inputId} className="text-label font-medium">
        {label}
      </label>
      {current ? (
        // eslint-disable-next-line @next/next/no-img-element -- Admin preview of a stored file.
        <img src={certificate ? imageUrl(current, 640, "site") : siteImageUrl(current)} alt={`Current: ${label}`} className="max-h-32 max-w-full rounded-media border border-rule" />
      ) : (
        <p className="text-small text-ink-2">{target === "portrait" ? "Using the photo that came with the site." : "None yet."}</p>
      )}
      <FileDrop
        key={current ?? "none"}
        id={inputId}
        accept={target === "portrait" || certificate ? "image/jpeg,image/png,image/webp,image/avif" : "image/png,image/webp"}
        hint={target === "portrait" || certificate ? "JPEG, PNG, WebP or AVIF" : "PNG or WebP"}
        onFile={setFile}
      />
      {certificate ? (
        <div className="w-full">
          <Field label="Description of the certificate image" value={alt} onChange={(event) => setAlt(event.target.value)} />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-s2">
        <Button variant="outline" loading={busy === "upload"} onClick={upload}>
          Upload<span className="sr-only">: {label}</span>
        </Button>
        {current ? (
          <Button variant="text" loading={busy === "remove"} onClick={remove}>
            Remove<span className="sr-only">: {label}</span>
          </Button>
        ) : null}
      </div>
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
    </div>
  );
}
