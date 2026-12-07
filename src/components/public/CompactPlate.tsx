import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/public/Button";
import { MediaImage } from "@/components/public/CaseStudyBody";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { TechLogo } from "@/components/ui/TechLogo";
import { yearRange } from "@/lib/format";
import { categoryLabels, statusLabels, type ProjectSummary } from "@/lib/projects";

/**
 * The picture of a project at 4:3: its cover, else its architecture diagram, else its title set large on navy
 * (Addendum 02 section 5.4). The generated panel repeats the heading below it, so it is hidden from screen readers.
 */
function Cover({ project }: { project: ProjectSummary }) {
  const asset = project.cover ?? project.diagram;
  if (asset) {
    return (
      <div className="aspect-4/3 overflow-hidden border border-ink bg-surface [&>img]:h-full [&>img]:object-cover [&>img]:object-top">
        <MediaImage asset={asset} sizes="(min-width: 1024px) 640px, 100vw" />
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="flex aspect-4/3 flex-col items-start justify-between gap-s4 overflow-hidden bg-navy p-s5">
      <Logo tone="on-navy" size={40} />
      <p className="font-display text-heading text-on-navy wrap-break-word">{project.title}</p>
    </div>
  );
}

/** A project plate at the smaller size, used on /projects and under "Related work" (FR-005, FR-013). */
export function CompactPlate({ project, headingLevel: Heading }: { project: ProjectSummary; headingLevel: "h2" | "h3" }) {
  const href = `/projects/${project.slug}`;
  const facts = [
    categoryLabels[project.category] ?? project.category,
    project.role,
    yearRange(project.periodStart, project.periodEnd, project.isOngoing),
  ].filter(Boolean);
  return (
    <article data-sheet-origin className="flex w-full min-w-0 flex-col items-start gap-s4">
      <div className="w-full">
        <Cover project={project} />
      </div>
      <Heading className="text-subheading wrap-break-word">
        <Link href={href} scroll={false} className="underline-offset-4 hover:underline">
          {project.title}
        </Link>
      </Heading>
      {project.summary ? <p className="max-w-reading text-body">{project.summary}</p> : null}
      <p className="tabular text-small text-ink-2">{facts.join(", ")}</p>
      {project.technologies.length ? (
        <ul className="flex flex-wrap gap-x-s4 gap-y-s2">
          {project.technologies.slice(0, 4).map((technology) => (
            <li key={technology.slug}>
              <TechLogo name={technology.name} />
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-auto flex w-full flex-wrap items-center justify-between gap-s4">
        {project.status ? <Tag>{statusLabels[project.status]}</Tag> : <span />}
        <Button variant="outline" href={href} scroll={false}>
          Open project<span className="sr-only">: {project.title}</span>
          <Icon icon={ArrowUpRight} size="inline" />
        </Button>
      </div>
    </article>
  );
}
