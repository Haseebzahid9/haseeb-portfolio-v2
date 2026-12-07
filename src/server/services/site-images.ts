import "server-only";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import sharp from "sharp";
import { mediaWidths } from "@/lib/media";
import { IMAGE_MAX_BYTES, type ImageTarget, type siteImageSchema } from "@/lib/schemas/admin";
import type { Database } from "@/server/db/client";
import { certifications, education, experience, siteSettings, skills } from "@/server/db/schema";
import { BadRequestError, NotFoundError, UnsupportedMediaError, ValidationError } from "@/server/errors";
import { download, sniff } from "@/server/services/media";
import { BUCKETS, getStorage } from "@/server/storage";
import type { z } from "zod";

/** The portrait, company, institution, issuer and technology logos, and certificate images (Addendum 02 section 8). */

const tables = {
  "experience-logo": experience,
  "education-logo": education,
  "certificate-logo": certifications,
  "skill-logo": skills,
} as const;

/** Public cache tags each target feeds. */
export const imageTags: Record<ImageTarget, string[]> = {
  portrait: ["settings"],
  "experience-logo": ["experience"],
  "education-logo": ["education"],
  "certificate-logo": ["certifications"],
  "certificate-image": ["certifications"],
  "skill-logo": ["skills"],
};

async function store(path: string, bytes: Buffer) {
  const { error } = await getStorage().from(BUCKETS.site).upload(path, bytes, { contentType: "image/webp", upsert: false });
  if (error) throw new BadRequestError("Could not store the image. Try again.");
}

const filesOf = (target: ImageTarget, base: string) =>
  target === "certificate-image" ? mediaWidths.map((width) => `${base}/${width}.webp`) : [`${base}.webp`];

async function removeFiles(target: ImageTarget, base: string | null) {
  if (base) await getStorage().from(BUCKETS.site).remove(filesOf(target, base));
}

/** The stored base for a target, after checking the item exists. */
async function currentBase(db: Database, target: ImageTarget, id?: string): Promise<string | null> {
  if (target === "portrait") {
    const [row] = await db.select({ value: siteSettings.value }).from(siteSettings).where(eq(siteSettings.key, "portrait"));
    return (row?.value as { base?: string } | undefined)?.base ?? null;
  }
  const table = target === "certificate-image" ? certifications : tables[target];
  const column = target === "certificate-image" ? certifications.imageBase : tables[target].logoBase;
  const [row] = await db.select({ base: column }).from(table).where(eq(table.id, id!));
  if (!row) throw new NotFoundError("Item not found.");
  return row.base;
}

type Picture = { base: string; width: number; height: number; alt: string | null } | null;

/** Points the item at a new picture, or at none. Returns the row's new timestamp for the open form. */
async function save(db: Database, target: ImageTarget, id: string | undefined, picture: Picture) {
  if (target === "portrait") {
    if (!picture) await db.delete(siteSettings).where(eq(siteSettings.key, "portrait"));
    else {
      const value = { base: picture.base };
      await db
        .insert(siteSettings)
        .values({ key: "portrait", value })
        .onConflictDoUpdate({ target: siteSettings.key, set: { value, updatedAt: new Date() } });
    }
    return null;
  }
  if (target === "certificate-image") {
    const [row] = await db
      .update(certifications)
      .set({
        imageBase: picture?.base ?? null,
        imageWidth: picture?.width ?? null,
        imageHeight: picture?.height ?? null,
        imageAlt: picture?.alt ?? null,
      })
      .where(eq(certifications.id, id!))
      .returning({ updatedAt: certifications.updatedAt });
    return row.updatedAt.toISOString();
  }
  // Skills have no timestamp, so there is no open-form stamp to hand back.
  if (target === "skill-logo") {
    await db.update(skills).set({ logoBase: picture?.base ?? null }).where(eq(skills.id, id!));
    return null;
  }
  const table = tables[target];
  const [row] = await db
    .update(table)
    .set({ logoBase: picture?.base ?? null })
    .where(eq(table.id, id!))
    .returning({ updatedAt: table.updatedAt });
  return row.updatedAt.toISOString();
}

/** Checks the staged file, re-encodes it with all metadata dropped, stores it and replaces the old one. */
export async function setImage(db: Database, input: z.infer<typeof siteImageSchema>) {
  const { target, id } = input;
  const old = await currentBase(db, target, id);
  const raw = await download(BUCKETS.staging, input.stagingPath, IMAGE_MAX_BYTES);
  const type = sniff(raw);
  if (!type || type === "pdf") throw new UnsupportedMediaError("This file is not a JPEG, PNG, WebP or AVIF image.");
  const image = sharp(raw, { limitInputPixels: 40_000_000 }).rotate();
  const meta = await sharp(raw, { limitInputPixels: 40_000_000 })
    .metadata()
    .catch(() => {
      throw new UnsupportedMediaError("This image could not be read.");
    });

  let base: string;
  let size = { width: 0, height: 0 };
  if (target === "certificate-image") {
    base = `certificates/${randomUUID()}`;
    for (const width of mediaWidths) {
      const out = await image.clone().resize({ width, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
      if (width === mediaWidths.at(-1)) size = { width: out.info.width, height: out.info.height };
      await store(`${base}/${width}.webp`, out.data);
    }
  } else if (target === "portrait") {
    base = `portrait/${randomUUID()}`;
    await store(`${base}.webp`, await image.resize(800, 800, { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 85 }).toBuffer());
  } else {
    // Logos are drawn in one colour from their shape, so a solid background would show as a plain block.
    if (!meta.hasAlpha) throw new ValidationError({ file: "Use a PNG or WebP logo with a transparent background." });
    base = `logos/${randomUUID()}`;
    await store(`${base}.webp`, await image.resize(256, 256, { fit: "inside", withoutEnlargement: true }).webp({ quality: 90 }).toBuffer());
  }

  const updatedAt = await save(db, target, id, { base, ...size, alt: input.alt ?? null });
  await removeFiles(target, old);
  await getStorage().from(BUCKETS.staging).remove([input.stagingPath]);
  return { base, updatedAt };
}

export async function removeImage(db: Database, target: ImageTarget, id?: string) {
  const old = await currentBase(db, target, id);
  const updatedAt = await save(db, target, id, null);
  await removeFiles(target, old);
  return { base: null, updatedAt };
}
