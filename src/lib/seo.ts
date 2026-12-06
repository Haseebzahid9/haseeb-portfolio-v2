import type { Metadata } from "next";

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
export const absoluteUrl = (path: string) => `${siteUrl()}${path === "/" ? "" : path}`;

/**
 * Title, description, canonical URL, Open Graph and Twitter tags for one public page (FR-093). Titles are
 * absolute, so the layout's "| Haseeb Raza" template is not added twice. Images come from the opengraph-image
 * files unless `images` is given.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = "website",
  images,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  images?: { url: string; width: number; height: number; alt: string }[];
}): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      title,
      description,
      url: absoluteUrl(path),
      siteName: "Haseeb Raza",
      locale: "en_GB",
      type,
      ...(images ? { images } : {}),
    },
    twitter: { card: "summary_large_image", title, description, ...(images ? { images } : {}) },
  };
}

/** Serialises JSON-LD so a value can never close the script element (SEC-09). */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
