"use client";

import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { sendJson } from "@/components/admin/api";
import { FileDrop } from "@/components/admin/FileDrop";
import { FormMessage } from "@/components/admin/FormControls";
import { uploadFile } from "@/components/admin/MediaManager";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";

/** The picture size of a video file, read by the browser before upload. */
function sizeOf(file: File) {
  return new Promise<{ width: number; height: number } | null>((resolve) => {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (size: { width: number; height: number } | null) => {
      URL.revokeObjectURL(url);
      resolve(size);
    };
    video.preload = "metadata";
    video.onloadedmetadata = () => done(video.videoWidth ? { width: video.videoWidth, height: video.videoHeight } : null);
    video.onerror = () => done(null);
    video.src = url;
  });
}

export function DemoVideoUpload({ projectId }: { projectId: string }) {
  const router = useRouter();
  const inputId = useId();
  const [file, setFile] = useState<File | null>(null);
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [uploads, setUploads] = useState(0);

  async function upload() {
    if (!file) return setError("Choose a video first.");
    if (!alt.trim()) return setError("Say what the video shows.");
    setBusy(true);
    setError("");
    const size = await sizeOf(file);
    const sent = size ? await uploadFile(file, "demo-video") : { ok: false as const, message: "This video could not be read." };
    if (!sent.ok) {
      setBusy(false);
      return setError(sent.message);
    }
    const result = await sendJson(`/api/v1/admin/projects/${projectId}/video`, "POST", { stagingPath: sent.stagingPath, alt, ...size });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setFile(null);
    setAlt("");
    setUploads((n) => n + 1);
    router.refresh();
  }

  return (
    <div className="flex flex-col items-start gap-s3 rounded-media border border-rule p-s4">
      <label htmlFor={inputId} className="text-label font-medium">
        Demo video (MP4 or WebM, up to 50 MB; a new one replaces the old)
      </label>
      <FileDrop key={uploads} id={inputId} accept="video/mp4,video/webm" hint="MP4 or WebM" onFile={setFile} />
      <div className="w-full">
        <Field label="What the video shows" value={alt} onChange={(e) => setAlt(e.target.value)} />
      </div>
      <Button variant="outline" loading={busy} onClick={upload}>
        Upload video
      </Button>
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
    </div>
  );
}
