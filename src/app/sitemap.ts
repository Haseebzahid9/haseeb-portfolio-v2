import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { getProjects } from "@/server/content";

/** FR-094: public pages and every published project, with lastmod from updated_at where it is known. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const newest = projects
    .map((p) => p.updatedAt)
    .filter((v): v is string => Boolean(v))
    .sort()
    .at(-1);
  return [
    { url: absoluteUrl("/"), ...(newest ? { lastModified: newest } : {}) },
    { url: absoluteUrl("/projects"), ...(newest ? { lastModified: newest } : {}) },
    { url: absoluteUrl("/about") },
    { url: absoluteUrl("/resume") },
    { url: absoluteUrl("/contact") },
    { url: absoluteUrl("/privacy") },
    { url: absoluteUrl("/terms") },
    ...projects.map((project) => ({
      url: absoluteUrl(`/projects/${project.slug}`),
      ...(project.updatedAt ? { lastModified: project.updatedAt } : {}),
    })),
  ];
}
