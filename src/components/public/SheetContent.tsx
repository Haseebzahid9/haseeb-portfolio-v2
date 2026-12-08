import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudyBody, MediaFigure, MediaImage } from "@/components/public/CaseStudyBody";
import { DemoVideo } from "@/components/public/DemoVideo";
import { SheetBar } from "@/components/public/ProjectSheet";
import { ScreenshotPager } from "@/components/public/ScreenshotPager";
import { ProjectMeta } from "@/components/public/ProjectMeta";
import { frameAddress, isIllustration } from "@/lib/media";
import { getProject } from "@/server/content";

/** The case study inside the sheet. The detail starts at once: media first, then the sections in the owner's order. */
export async function SheetContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const video = project.media.find((m) => m.kind === "demo_video");
  const cover = project.cover ?? project.media.find((m) => m.kind === "cover" || m.kind === "diagram");
  // Real screens only get the browser frame: the long captures first, then the cover. An illustration is not one.
  const screenshots = project.media.filter((m) => m.kind === "fullpage_screenshot");
  if (cover && cover.kind === "cover" && !isIllustration(cover)) screenshots.push(cover);

  return (
    <article>
      <SheetBar title={project.title} href={`/projects/${project.slug}`} />
      <header className="container-page flex flex-col gap-s4 pt-s7">
        <h2 className="text-title wrap-break-word">{project.title}</h2>
        {project.summary ? <p className="max-w-reading text-lead text-ink-2">{project.summary}</p> : null}
        <ProjectMeta project={project} />
      </header>

      {screenshots.length || cover ? (
        <div className="container-page pt-s7">
          {screenshots.length ? (
            <ScreenshotPager
              title={project.title}
              address={frameAddress(project)}
              pages={screenshots.map((shot, index) => ({
                id: shot.id,
                caption: shot.caption ?? `Page ${index + 1}`,
                image: <MediaImage asset={shot} sizes="(min-width: 1240px) 1160px, 100vw" priority={index === 0} />,
              }))}
            />
          ) : cover ? (
            <MediaFigure asset={cover} priority />
          ) : null}
        </div>
      ) : null}

      {video ? (
        <div className="container-page pt-s7">
          <DemoVideo asset={video} project={project.slug} />
        </div>
      ) : null}

      <div className="container-page pt-s8">
        <CaseStudyBody project={project} />
      </div>

      <nav aria-label="More projects" className="container-page py-s8">
        <div className="flex flex-wrap justify-between gap-s5 border-t border-rule pt-s5">
          {project.previous ? (
            <Link href={`/projects/${project.previous.slug}`} replace scroll={false} className="text-link">
              Previous: {project.previous.title}
            </Link>
          ) : (
            <span />
          )}
          {project.next ? (
            <Link href={`/projects/${project.next.slug}`} replace scroll={false} className="text-link">
              Next: {project.next.title}
            </Link>
          ) : null}
        </div>
      </nav>
    </article>
  );
}
