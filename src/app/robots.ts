import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

/** FR-094: admin and API stay out of search; the sitemap location is stated. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/resume/download"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
