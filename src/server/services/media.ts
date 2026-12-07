import "server-only";
import { randomUUID } from "node:crypto";
import { and, asc, eq, sql } from "drizzle-orm";
import sharp, { type Metadata } from "sharp";
import {
  IMAGE_MAX_BYTES,
  PDF_MAX_BYTES,
  imageTypes,
  type demoVideoSchema,
  type mediaCreateSchema,
  type mediaPatchSchema,
} from "@/lib/schemas/admin";
import { VIDEO_MAX_BYTES, mediaWidths, videoTypes } from "@/lib/media";
import type { Database } from "@/server/db/client";
import { projectMedia, projects } from "@/server/db/schema";
import { BadRequestError, NotFoundError, PayloadTooLargeError, UnsupportedMediaError, ValidationError } from "@/server/errors";
import { BUCKETS, getStorage } from "@/server/storage";
import type { z } from "zod";

/** File type from the first bytes, never from the name or the declared type (FR-064). */
export function sniff(bytes: Uint8Array): "jpeg" | "png" | "webp" | "avif" | "pdf" | null {
  const at = (i: number, ...v: number[]) => v.every((b, k) => bytes[i + k] === b);
  if (at(0, 0xff, 0xd8, 0xff)) return "jpeg";
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return "png";
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return "webp";
  if (at(4, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66)) return "avif";
  if (at(0, 0x25, 0x50, 0x44, 0x46, 0x2d)) return "pdf";
  return null;
}

/** Step 1 of an upload: a signed URL into a private staging area (SYSTEM_ARCHITECTURE section 8). */
export async function requestUpload(input: { purpose: "project-media" | "resume" | "demo-video"; contentType: string; byteSize: number }) {
  const isPdf = input.purpose === "resume";
  if (isPdf) {
    if (input.contentType !== "application/pdf") throw new UnsupportedMediaError("The resume must be a PDF.");
    if (input.byteSize > PDF_MAX_BYTES) throw new PayloadTooLargeError("The resume must be 5 MB or smaller.");
  } else if (input.purpose === "demo-video") {
    if (!(videoTypes as readonly string[]).includes(input.contentType)) throw new UnsupportedMediaError("Use an MP4 or WebM video.");
    if (input.byteSize > VIDEO_MAX_BYTES) throw new PayloadTooLargeError("Videos must be 50 MB or smaller.");
  } else {
    if (!(imageTypes as readonly string[]).includes(input.contentType)) {
      throw new UnsupportedMediaError("Use a JPEG, PNG, WebP or AVIF image.");
    }
    if (input.byteSize > IMAGE_MAX_BYTES) throw new PayloadTooLargeError("Images must be 8 MB or smaller.");
  }
  const bucket = isPdf ? BUCKETS.resumes : BUCKETS.staging;
  const stagingPath = isPdf ? `staging/${randomUUID()}.pdf` : `uploads/${randomUUID()}`;
  const { data, error } = await getStorage().from(bucket).createSignedUploadUrl(stagingPath);
  if (error || !data) throw new BadRequestError("Could not prepare the upload.");
  return { bucket, stagingPath, token: data.token };
}

export async function download(bucket: string, path: string, limit: number): Promise<Buffer> {
  const { data, error } = await getStorage().from(bucket).download(path);
  if (error || !data) throw new BadRequestError("The uploaded file was not found. Upload it again.");
  if (data.size > limit) throw new PayloadTooLargeError();
  return Buffer.from(await data.arrayBuffer());
}

type MediaInput = z.infer<typeof mediaCreateSchema>;

/**
 * Step 2 (FR-064): check the signature, check the size in pixels, re-encode to WebP at three widths with all
 * metadata dropped, store them under an unguessable path, record the row and remove the staging file.
 */
export async function addMedia(db: Database, projectId: string, input: MediaInput) {
  const [project] = await db.select({ id: projects.id, cover: projects.coverMediaId }).from(projects).where(eq(projects.id, projectId));
  if (!project) throw new NotFoundError("Project not found.");

  const raw = await download(BUCKETS.staging, input.stagingPath, IMAGE_MAX_BYTES);
  const type = sniff(raw);
  if (!type || type === "pdf") throw new UnsupportedMediaError("This file is not a JPEG, PNG, WebP or AVIF image.");

  let meta: Metadata;
  try {
    meta = await sharp(raw, { limitInputPixels: 80_000_000 }).metadata();
  } catch {
    throw new UnsupportedMediaError("This image could not be read.");
  }
  // EXIF orientation can swap the sides, so size the oriented image.
  const swap = (meta.orientation ?? 1) >= 5;
  const width = swap ? meta.height : meta.width;
  const height = swap ? meta.width : meta.height;
  if (!width || !height) throw new UnsupportedMediaError("This image could not be read.");
  // A full-page screenshot is tall: its height may reach the WebP limit, its width stays within 6000.
  const tall = input.kind === "fullpage_screenshot";
  if (tall ? width > 6000 || height > 16_383 : Math.max(width, height) > 6000)
    throw new ValidationError({
      file: tall
        ? "A full-page screenshot can be 6000 pixels wide and 16383 pixels high at most."
        : "Images can be 6000 pixels on the longest side at most.",
    });

  const mediaId = randomUUID();
  const base = `projects/${projectId}/${mediaId}`;
  const storage = getStorage().from(BUCKETS.media);
  let totalBytes = 0;
  for (const target of mediaWidths) {
    const out = await sharp(raw).rotate().resize({ width: target, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    totalBytes += out.length;
    const { error } = await storage.upload(`${base}/${target}.webp`, out, { contentType: "image/webp", upsert: false });
    if (error) throw new BadRequestError("Could not store the image. Try again.");
  }

  const [{ n }] = await db.select({ n: sql<number>`count(*)::int` }).from(projectMedia).where(eq(projectMedia.projectId, projectId));
  const [row] = await db
    .insert(projectMedia)
    .values({
      id: mediaId,
      projectId,
      kind: input.kind,
      storageBase: base,
      width,
      height,
      byteSize: Math.min(totalBytes, 8_388_608),
      alt: input.isDecorative ? null : (input.alt ?? null),
      isDecorative: input.isDecorative,
      caption: input.caption ?? null,
      sortOrder: n,
    })
    .returning();
  let projectUpdatedAt: string | null = null;
  if (input.kind === "cover" || (!project.cover && input.kind !== "og" && input.kind !== "fullpage_screenshot")) {
    const [p] = await db.update(projects).set({ coverMediaId: mediaId, updatedAt: new Date() }).where(eq(projects.id, projectId)).returning({ u: projects.updatedAt });
    projectUpdatedAt = p.u.toISOString();
  }
  await getStorage().from(BUCKETS.staging).remove([input.stagingPath]);
  return { media: row, projectUpdatedAt };
}

export async function listMedia(db: Database, projectId: string) {
  return db.select().from(projectMedia).where(eq(projectMedia.projectId, projectId)).orderBy(asc(projectMedia.sortOrder), asc(projectMedia.createdAt));
}

type MediaPatch = z.infer<typeof mediaPatchSchema>;

export async function patchMedia(db: Database, projectId: string, mediaId: string, patch: MediaPatch) {
  const { makeCover, ...fields } = patch;
  const [row] = await db.select().from(projectMedia).where(and(eq(projectMedia.id, mediaId), eq(projectMedia.projectId, projectId)));
  if (!row) throw new NotFoundError("Image not found.");
  // A video stays a video: it has no image files to be a cover or a gallery picture.
  if (row.kind === "demo_video" && (fields.kind || makeCover)) throw new ValidationError({ kind: "A video cannot be used as an image." });
  const decorative = fields.isDecorative ?? row.isDecorative;
  const alt = fields.alt === undefined ? row.alt : fields.alt;
  if (!decorative && !alt) throw new ValidationError({ alt: "Describe the image, or mark it decorative." });
  const set: Partial<typeof projectMedia.$inferInsert> = { ...fields, alt: decorative ? null : alt, isDecorative: decorative };
  await db.update(projectMedia).set(set).where(eq(projectMedia.id, mediaId));
  let projectUpdatedAt: string | null = null;
  if (makeCover) {
    const [p] = await db.update(projects).set({ coverMediaId: mediaId, updatedAt: new Date() }).where(eq(projects.id, projectId)).returning({ u: projects.updatedAt });
    projectUpdatedAt = p.u.toISOString();
  }
  return { projectUpdatedAt };
}

/** Removes the row and its three files. Reports sections that still mention the image (FR-065). */
export async function deleteMedia(db: Database, projectId: string, mediaId: string) {
  const [row] = await db.select().from(projectMedia).where(and(eq(projectMedia.id, mediaId), eq(projectMedia.projectId, projectId)));
  if (!row) throw new NotFoundError("Image not found.");
  const [proj] = await db.select({ cover: projects.coverMediaId, og: projects.ogMediaId }).from(projects).where(eq(projects.id, projectId));
  let projectUpdatedAt: string | null = null;
  if (proj.cover === mediaId || proj.og === mediaId) {
    const [p] = await db
      .update(projects)
      .set({ coverMediaId: proj.cover === mediaId ? null : proj.cover, ogMediaId: proj.og === mediaId ? null : proj.og, updatedAt: new Date() })
      .where(eq(projects.id, projectId))
      .returning({ u: projects.updatedAt });
    projectUpdatedAt = p.u.toISOString();
  }
  await db.delete(projectMedia).where(eq(projectMedia.id, mediaId));
  await getStorage()
    .from(BUCKETS.media)
    .remove(row.kind === "demo_video" ? [row.storageBase] : mediaWidths.map((w) => `${row.storageBase}/${w}.webp`));
  return { projectUpdatedAt };
}

/** A demo video is stored as uploaded, after checking its first bytes. One per project: a new one replaces it. */
export async function addDemoVideo(db: Database, projectId: string, input: z.infer<typeof demoVideoSchema>) {
  const [project] = await db.select({ id: projects.id }).from(projects).where(eq(projects.id, projectId));
  if (!project) throw new NotFoundError("Project not found.");
  const raw = await download(BUCKETS.staging, input.stagingPath, VIDEO_MAX_BYTES);
  const type = sniffVideo(raw);
  if (!type) throw new UnsupportedMediaError("This file is not an MP4 or WebM video.");

  const mediaId = randomUUID();
  const path = `projects/${projectId}/${mediaId}/video.${type}`;
  const { error } = await getStorage().from(BUCKETS.media).upload(path, raw, { contentType: `video/${type}`, upsert: false });
  if (error) throw new BadRequestError("Could not store the video. Try again.");

  const old = await db
    .select({ id: projectMedia.id })
    .from(projectMedia)
    .where(and(eq(projectMedia.projectId, projectId), eq(projectMedia.kind, "demo_video")));
  const [row] = await db
    .insert(projectMedia)
    .values({
      id: mediaId,
      projectId,
      kind: "demo_video",
      storageBase: path,
      width: input.width,
      height: input.height,
      byteSize: raw.length,
      alt: input.alt,
    })
    .returning();
  for (const previous of old) await deleteMedia(db, projectId, previous.id);
  await getStorage().from(BUCKETS.staging).remove([input.stagingPath]);
  return { media: row, projectUpdatedAt: null };
}

/** MP4 (an ISO file box that is not an AVIF image) or WebM (an EBML header). */
export function sniffVideo(bytes: Uint8Array): "mp4" | "webm" | null {
  const text = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (text(4, 8) === "ftyp" && !["avif", "avis", "heic", "mif1"].includes(text(8, 12))) return "mp4";
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) return "webm";
  return null;
}
