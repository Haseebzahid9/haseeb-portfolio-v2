import { ImageResponse } from "next/og";
import { OgCard } from "@/components/public/OgCard";
import { categoryLabels } from "@/lib/projects";
import { getProject, getSettings } from "@/server/content";

export const alt = "Case study by Haseeb Raza";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Per case study: title, category and name (FR-096). Used when the owner has not uploaded a sharing image. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSettings()]);
  const name = settings.identity?.displayName ?? "Haseeb Raza";
  return new ImageResponse(
    <OgCard
      title={project?.title ?? "Project"}
      label={project ? `Case study, ${categoryLabels[project.category] ?? project.category}` : undefined}
      name={name}
    />,
    size,
  );
}
