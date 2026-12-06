import type { MetadataRoute } from "next";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** FR-094: admin and API stay out of search; the sitemap location is stated. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/resume/download"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
