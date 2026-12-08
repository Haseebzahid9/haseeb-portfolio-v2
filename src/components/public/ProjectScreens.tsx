import { MediaFigure, MediaImage } from "@/components/public/CaseStudyBody";
import { ScreenshotPager } from "@/components/public/ScreenshotPager";
import { frameAddress, isIllustration } from "@/lib/media";
import type { CaseStudy } from "@/server/content";

/**
 * The picture at the top of a project, shared by the sheet and the full page. Real screens get the browser frame,
 * long captures first and the cover after them; an illustration or diagram is shown as it is. Nothing renders when a
 * project has no picture.
 */
export function ProjectScreens({ project }: { project: CaseStudy }) {
  const cover = project.cover ?? project.media.find((m) => m.kind === "cover" || m.kind === "diagram");
  const screens = project.media.filter((m) => m.kind === "fullpage_screenshot");
  if (cover && cover.kind === "cover" && !isIllustration(cover)) screens.push(cover);
  if (!screens.length) return cover ? <MediaFigure asset={cover} priority /> : null;
  return (
    <ScreenshotPager
      title={project.title}
      address={frameAddress(project)}
      pages={screens.map((shot, index) => ({
        id: shot.id,
        caption: shot.caption ?? `Page ${index + 1}`,
        image: <MediaImage asset={shot} sizes="(min-width: 1240px) 1160px, 100vw" priority={index === 0} />,
      }))}
    />
  );
}
