/** Uploaded images: three WebP derivatives under one immutable path (FR-064, SYSTEM_ARCHITECTURE 8). */
export const mediaWidths = [640, 1280, 1920] as const;

/** Image kinds go through the WebP pipeline. demo_video is a video file with its own route. */
export const imageMediaKinds = ["cover", "gallery", "diagram", "inline", "og", "fullpage_screenshot"] as const;
export const mediaKinds = [...imageMediaKinds, "demo_video"] as const;
export type MediaKind = (typeof mediaKinds)[number];

/** A numbered note placed on a diagram by fractions of its size (DATABASE_SCHEMA 3.4). */
export type Annotation = { n: number; x: number; y: number; note: string };

export type MediaAsset = {
  id: string;
  kind: MediaKind;
  base: string;
  width: number;
  height: number;
  alt: string | null;
  isDecorative: boolean;
  caption: string | null;
  longDescription: string | null;
  annotations: Annotation[];
};

export type PublicBucket = "media" | "site";

export function publicUrl(bucket: PublicBucket, path: string): string {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""}/storage/v1/object/public/${bucket}/${path}`;
}

export const imageUrl = (base: string, width: (typeof mediaWidths)[number], bucket: PublicBucket = "media") =>
  publicUrl(bucket, `${base}/${width}.webp`);

/** Derivatives are never enlarged, so a small source is described at its real width. */
export function imageSrcSet(base: string, sourceWidth: number, bucket: PublicBucket = "media"): string {
  const seen = new Set<number>();
  return mediaWidths
    .flatMap((width) => {
      const actual = Math.min(width, sourceWidth);
      if (seen.has(actual)) return [];
      seen.add(actual);
      return [`${imageUrl(base, width, bucket)} ${actual}w`];
    })
    .join(", ");
}

export const VIDEO_MAX_BYTES = 50 * 1024 * 1024;
export const videoTypes = ["video/mp4", "video/webm"] as const;

/** Logos and the portrait are one WebP file in the public "site" bucket. */
export const siteImageUrl = (base: string) => publicUrl("site", `${base}.webp`);
