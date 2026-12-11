"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useState } from "react";
import { sendJson } from "@/components/admin/api";
import { FileDrop } from "@/components/admin/FileDrop";
import { FormMessage } from "@/components/admin/FormControls";
import { ImageAdjust } from "@/components/admin/ImageAdjust";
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
  const adjustable = certificate || target === "portrait";
  const [adjusting, setAdjusting] = useState(false);
  // A small preview of the chosen file, so the owner sees it before pressing OK.
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview]);

  async function adjustCurrent() {
    if (!current) return;
    setError("");
    try {
      const response = await fetch(certificate ? imageUrl(current, 1280, "site") : siteImageUrl(current));
      if (!response.ok) throw new Error("fetch");
      const blob = await response.blob();
      setFile(new File([blob], "current.webp", { type: blob.type || "image/webp" }));
      setAdjusting(true);
    } catch {
      setError("The current picture could not be loaded for editing. Upload it again to edit it.");
    }
  }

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
      {adjusting && file ? (
        <ImageAdjust
          source={file}
          onApply={(adjusted) => {
            setFile(adjusted);
            setAdjusting(false);
          }}
          onCancel={() => setAdjusting(false)}
        />
      ) : (
        <>
          <FileDrop
            key={current ?? "none"}
            id={inputId}
            accept={target === "portrait" || certificate ? "image/jpeg,image/png,image/webp,image/avif" : "image/png,image/webp"}
            hint={target === "portrait" || certificate ? "JPEG, PNG, WebP or AVIF" : "PNG or WebP"}
            onFile={setFile}
          />
          {file && preview ? (
            <div className="flex w-full flex-col gap-s2">
              <p className="text-small font-medium">Ready to upload</p>
              {/* eslint-disable-next-line @next/next/no-img-element -- Local preview of the chosen file. */}
              <img src={preview} alt="Preview of the chosen picture" className="max-h-48 max-w-full rounded-media border border-rule object-contain" />
            </div>
          ) : null}
          {certificate ? (
            <div className="w-full">
              <Field label="Description of the certificate image" value={alt} onChange={(event) => setAlt(event.target.value)} />
            </div>
          ) : null}
          <div className="flex flex-wrap gap-s2">
            {file ? (
              <>
                <Button loading={busy === "upload"} onClick={upload}>
                  OK, upload<span className="sr-only">: {label}</span>
                </Button>
                {adjustable ? (
                  <Button variant="outline" onClick={() => setAdjusting(true)}>
                    Edit picture<span className="sr-only">: {label}</span>
                  </Button>
                ) : null}
                <Button variant="text" onClick={() => setFile(null)}>
                  Discard
                </Button>
              </>
            ) : (
              <>
                {current && adjustable ? (
                  <Button variant="outline" onClick={adjustCurrent}>
                    Edit current picture<span className="sr-only">: {label}</span>
                  </Button>
                ) : null}
                {current ? (
                  <Button variant="text" loading={busy === "remove"} onClick={remove}>
                    Remove<span className="sr-only">: {label}</span>
                  </Button>
                ) : null}
              </>
            )}
          </div>
        </>
      )}
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
    </div>
  );
}
