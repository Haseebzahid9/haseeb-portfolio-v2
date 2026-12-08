"use client";

import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson } from "@/components/admin/api";
import { FileDrop } from "@/components/admin/FileDrop";
import { DemoVideoUpload } from "@/components/admin/DemoVideoUpload";
import { CheckboxField, FormMessage, SelectField } from "@/components/admin/FormControls";
import { Button } from "@/components/public/Button";
import { Field, TextareaField } from "@/components/public/Field";
import { imageUrl, publicUrl, type Annotation, type MediaKind } from "@/lib/media";

export type AdminMedia = {
  id: string;
  kind: MediaKind;
  storageBase: string;
  width: number;
  height: number;
  alt: string | null;
  isDecorative: boolean;
  caption: string | null;
  longDescription: string | null;
  annotations: Annotation[];
};

const kinds = [
  { value: "cover", label: "Cover" },
  { value: "gallery", label: "Gallery" },
  { value: "diagram", label: "Diagram" },
  { value: "inline", label: "Inside the text" },
  { value: "fullpage_screenshot", label: "Full-page screenshot" },
];

/** Uploads straight to storage with a signed URL, then asks the server to process the file (FR-064, FR-065). */
export async function uploadFile(file: File, purpose: "project-media" | "resume" | "demo-video") {
  const ticket = await sendJson<{ bucket: string; stagingPath: string; token: string }>("/api/v1/admin/uploads", "POST", {
    purpose,
    filename: file.name,
    contentType: file.type,
    byteSize: file.size,
  });
  if (!ticket.ok) return { ok: false as const, message: ticket.message };
  const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  });
  const { error } = await client.storage
    .from(ticket.data.bucket)
    .uploadToSignedUrl(ticket.data.stagingPath, ticket.data.token, file, { contentType: file.type });
  if (error) return { ok: false as const, message: "The upload did not finish. Try again." };
  return { ok: true as const, stagingPath: ticket.data.stagingPath };
}

function MediaItem({
  projectId,
  item,
  isCover,
  onStamp,
}: {
  projectId: string;
  item: AdminMedia;
  isCover: boolean;
  onStamp: (stamp: string | null) => void;
}) {
  const router = useRouter();
  const url = `/api/v1/admin/projects/${projectId}/media/${item.id}`;
  const [v, setV] = useState({
    kind: item.kind,
    alt: item.alt ?? "",
    isDecorative: item.isDecorative,
    caption: item.caption ?? "",
    longDescription: item.longDescription ?? "",
    notes: item.annotations.map((a) => ({ x: String(Math.round(a.x * 100)), y: String(Math.round(a.y * 100)), note: a.note })),
  });
  const [msg, setMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function save(makeCover = false) {
    setBusy(makeCover ? "cover" : "save");
    setMsg(null);
    const result = await sendJson<{ projectUpdatedAt: string | null }>(url, "PATCH", {
      kind: v.kind,
      alt: v.alt,
      isDecorative: v.isDecorative,
      caption: v.caption,
      longDescription: v.longDescription,
      annotations: v.notes.map((n, i) => ({ n: i + 1, x: Number(n.x) / 100, y: Number(n.y) / 100, note: n.note })),
      makeCover,
    });
    setBusy("");
    if (!result.ok) {
      setErrors(result.fields);
      return setMsg({ tone: "error", text: result.message });
    }
    setErrors({});
    onStamp(result.data.projectUpdatedAt);
    setMsg({ tone: "ok", text: makeCover ? "Now the cover." : "Saved." });
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Delete this image for good?")) return;
    setBusy("delete");
    const result = await sendJson<{ projectUpdatedAt: string | null }>(url, "DELETE");
    setBusy("");
    if (!result.ok) return setMsg({ tone: "error", text: result.message });
    onStamp(result.data.projectUpdatedAt);
    router.refresh();
  }

  if (item.kind === "demo_video") {
    return (
      <li className="flex flex-col gap-s3 rounded-media border border-rule p-s4">
        <video src={publicUrl("media", item.storageBase)} controls muted preload="metadata" aria-label={item.alt ?? "Demo video"} className="max-h-48 max-w-full self-start" />
        <p className="text-small text-ink-2">Demo video: {item.alt}</p>
        <div className="flex flex-wrap items-center gap-s2">
          <Button variant="danger" loading={busy === "delete"} onClick={remove}>
            Delete video
          </Button>
          {msg ? <FormMessage tone={msg.tone}>{msg.text}</FormMessage> : null}
        </div>
      </li>
    );
  }

  return (
    <li className="flex flex-col gap-s3 rounded-media border border-rule p-s4">
      {/* eslint-disable-next-line @next/next/no-img-element -- Admin preview of a stored derivative. */}
      <img src={imageUrl(item.storageBase, 640)} width={item.width} height={item.height} alt={item.alt ?? ""} className="h-auto max-h-48 w-auto max-w-full self-start rounded-media" />
      <p className="text-small text-ink-2">{isCover ? "Cover image." : ""} {item.width} by {item.height} pixels.</p>
      <SelectField label="Kind" value={v.kind} options={kinds} onChange={(kind) => setV({ ...v, kind: kind as MediaKind })} />
      <CheckboxField label="Decorative (no description needed)" checked={v.isDecorative} onChange={(isDecorative) => setV({ ...v, isDecorative })} />
      {!v.isDecorative ? <Field label="Description (alt text)" value={v.alt} error={errors.alt} onChange={(e) => setV({ ...v, alt: e.target.value })} /> : null}
      <Field label="Caption" value={v.caption} onChange={(e) => setV({ ...v, caption: e.target.value })} />
      {v.kind === "diagram" ? (
        <>
          <TextareaField label="Long description" hint="For screen readers. Up to 4,000 characters." value={v.longDescription} onChange={(e) => setV({ ...v, longDescription: e.target.value })} />
          <fieldset className="flex flex-col gap-s3">
            <legend className="text-label font-medium">Numbered notes (up to 6)</legend>
            {v.notes.map((n, i) => (
              <div key={i} className="flex flex-col gap-s2 rounded-media border border-rule p-s3">
                <p className="text-small font-medium">Note {i + 1}</p>
                <div className="grid grid-cols-2 gap-s3">
                  <Field label="Across (0 to 100)" type="number" min={0} max={100} value={n.x} onChange={(e) => setV({ ...v, notes: v.notes.map((m, j) => (j === i ? { ...m, x: e.target.value } : m)) })} />
                  <Field label="Down (0 to 100)" type="number" min={0} max={100} value={n.y} onChange={(e) => setV({ ...v, notes: v.notes.map((m, j) => (j === i ? { ...m, y: e.target.value } : m)) })} />
                </div>
                <Field label="Text" value={n.note} onChange={(e) => setV({ ...v, notes: v.notes.map((m, j) => (j === i ? { ...m, note: e.target.value } : m)) })} />
                <div>
                  <Button variant="text" onClick={() => setV({ ...v, notes: v.notes.filter((_, j) => j !== i) })}>
                    Remove note {i + 1}
                  </Button>
                </div>
              </div>
            ))}
            {v.notes.length < 6 ? (
              <div>
                <Button variant="outline" onClick={() => setV({ ...v, notes: [...v.notes, { x: "50", y: "50", note: "" }] })}>
                  Add note
                </Button>
              </div>
            ) : null}
          </fieldset>
        </>
      ) : null}
      <p className="text-small text-ink-2">To place this image inside a section, write ![description](media:{item.id}) on its own line.</p>
      <div className="flex flex-wrap items-center gap-s2">
        <Button loading={busy === "save"} onClick={() => save()}>
          Save image
        </Button>
        {!isCover ? (
          <Button variant="outline" loading={busy === "cover"} onClick={() => save(true)}>
            Make cover
          </Button>
        ) : null}
        <Button variant="danger" loading={busy === "delete"} onClick={remove}>
          Delete image
        </Button>
        {msg ? <FormMessage tone={msg.tone}>{msg.text}</FormMessage> : null}
      </div>
    </li>
  );
}

export function MediaManager({
  projectId,
  media,
  coverId,
  onStamp,
}: {
  projectId: string;
  media: AdminMedia[];
  coverId: string | null;
  onStamp: (stamp: string | null) => void;
}) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [kind, setKind] = useState("gallery");
  const [alt, setAlt] = useState("");
  const [caption, setCaption] = useState("");
  const [decorative, setDecorative] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function upload() {
    if (!file) return setMsg({ tone: "error", text: "Choose an image first." });
    setBusy(true);
    setMsg(null);
    const sent = await uploadFile(file, "project-media");
    if (!sent.ok) {
      setBusy(false);
      return setMsg({ tone: "error", text: sent.message });
    }
    const result = await sendJson<{ projectUpdatedAt: string | null }>(`/api/v1/admin/projects/${projectId}/media`, "POST", {
      stagingPath: sent.stagingPath,
      kind,
      alt,
      isDecorative: decorative,
      caption,
    });
    setBusy(false);
    if (!result.ok) {
      setErrors(result.fields);
      return setMsg({ tone: "error", text: result.fields.file ?? result.message });
    }
    onStamp(result.data.projectUpdatedAt);
    setFile(null);
    setAlt("");
    setCaption("");
    setErrors({});
    setMsg({ tone: "ok", text: "Image added." });
    router.refresh();
  }

  return (
    <section aria-labelledby="media-heading" className="flex flex-col gap-s5">
      <h2 id="media-heading" className="text-heading">
        Images
      </h2>
      <p className="text-small text-ink-2">JPEG, PNG, WebP or AVIF, up to 8 MB and 6000 pixels. The first image becomes the cover unless you choose another.</p>
      <div className="flex flex-col gap-s4 rounded-media border border-rule p-s4">
        <div className="flex flex-col gap-s2">
          <label htmlFor="media-file" className="text-label font-medium">
            Image file
          </label>
          <FileDrop key={media.length} id="media-file" accept="image/jpeg,image/png,image/webp,image/avif" hint="JPEG, PNG, WebP or AVIF" onFile={setFile} />
        </div>
        <SelectField label="Kind" value={kind} options={kinds} onChange={setKind} />
        <CheckboxField label="Decorative (no description needed)" checked={decorative} onChange={setDecorative} />
        {!decorative ? <Field label="Description (alt text)" hint="What the image shows, for people who cannot see it." value={alt} error={errors.alt} onChange={(e) => setAlt(e.target.value)} /> : null}
        <Field label="Caption" value={caption} onChange={(e) => setCaption(e.target.value)} />
        <div className="flex flex-wrap items-center gap-s4">
          <Button loading={busy} onClick={upload}>
            Upload image
          </Button>
          {msg ? <FormMessage tone={msg.tone}>{msg.text}</FormMessage> : null}
        </div>
      </div>
      <DemoVideoUpload projectId={projectId} />
      {media.length ? (
        <ul className="flex flex-col gap-s5">
          {media.map((item) => (
            <MediaItem key={item.id} projectId={projectId} item={item} isCover={item.id === coverId} onStamp={onStamp} />
          ))}
        </ul>
      ) : (
        <p className="text-body text-ink-2">No images yet.</p>
      )}
    </section>
  );
}
