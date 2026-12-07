import Link from "next/link";
import { notFound } from "next/navigation";
import { CaseStudyBody, MediaFigure, MediaImage } from "@/components/public/CaseStudyBody";
import { SheetBar } from "@/components/public/ProjectSheet";
import { ScrollingScreenshot } from "@/components/public/ScrollingScreenshot";
import { TextLink } from "@/components/public/TextLink";
import { yearRange } from "@/lib/format";
import { categoryLabels, statusLabels } from "@/lib/projects";
import { getProject } from "@/server/content";

/** The case study inside the sheet. The detail starts at once: media first, then the sections in the owner's order. */
export async function SheetContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const screenshot = project.media.find((m) => m.kind === "fullpage_screenshot");
  const cover = project.cover ?? project.media.find((m) => m.kind === "cover" || m.kind === "diagram");
  const facts = [
    categoryLabels[project.category] ?? project.category,
    project.role,
    yearRange(project.periodStart, project.periodEnd, project.isOngoing),
    project.status ? statusLabels[project.status] : null,
  ].filter(Boolean);
  const links = [
    ...(project.repoUrl ? [{ label: "Repository", url: project.repoUrl }] : []),
    ...(project.demoUrl ? [{ label: "Live demo", url: project.demoUrl }] : []),
    ...project.links,
  ];

  return (
    <article>
      <SheetBar title={project.title} href={`/projects/${project.slug}`} />
      <header className="container-page flex flex-col gap-s4 pt-s7">
        <h2 className="text-title wrap-break-word">{project.title}</h2>
        {project.summary ? <p className="max-w-reading text-lead text-ink-2">{project.summary}</p> : null}
        <p className="tabular text-small text-ink-2">{facts.join(", ")}</p>
        {project.technologies.length ? (
          <p className="max-w-reading text-small text-ink-2">{project.technologies.map((t) => t.name).join(", ")}</p>
        ) : null}
        {links.length ? (
          <p className="flex flex-wrap gap-x-s5 gap-y-s2">
            {links.map((link) => (
              <TextLink key={link.url} href={link.url} external>
                {link.label}
              </TextLink>
            ))}
          </p>
        ) : project.linksNote ? (
          <p className="text-small text-ink-2">{project.linksNote}</p>
        ) : null}
      </header>

      {screenshot || cover ? (
        <div className="container-page pt-s7">
          {screenshot ? (
            <ScrollingScreenshot key={screenshot.id} label={project.title}>
              <MediaImage asset={screenshot} sizes="(min-width: 1240px) 1160px, 100vw" priority />
            </ScrollingScreenshot>
          ) : cover ? (
            <MediaFigure asset={cover} priority />
          ) : null}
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
