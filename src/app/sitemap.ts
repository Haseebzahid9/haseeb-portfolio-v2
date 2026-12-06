import type { MetadataRoute } from "next";
import { getProjects } from "@/server/content";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** FR-094: public pages and every published project, with lastmod where the database knows it. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  return [
    ...["", "/about", "/projects", "/resume", "/contact"].map((path) => ({ url: `${base}${path}` })),
    ...projects.map((project) => ({ url: `${base}/projects/${project.slug}` })),
  ];
}
