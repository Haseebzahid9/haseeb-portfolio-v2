import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import Link from "next/link";
import { Button } from "@/components/public/Button";
import { MediaImage } from "@/components/public/CaseStudyBody";
import { Chip } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { TechLogo } from "@/components/ui/TechLogo";
import { frameAddress, isIllustration } from "@/lib/media";
import { categoryLabels, statusLabels, type ProjectSummary } from "@/lib/projects";

/**
 * The 16:10 picture of a project (Addendum 03 section 6.2): a real screenshot in a browser frame, an illustration or
 * diagram without one, and with no picture at all the title on navy (hidden from screen readers, as it repeats).
 */
function Thumbnail({ project }: { project: ProjectSummary }) {
  const asset = project.cover ?? project.diagram;
  if (!asset) {
    return (
      <div aria-hidden="true" className="flex aspect-16/10 items-end overflow-hidden rounded-media bg-navy p-s4">
        <p className="font-display text-subheading text-on-navy wrap-break-word">{project.title}</p>
      </div>
    );
  }
  const framed = asset.kind !== "diagram" && !isIllustration(asset);
  return (
    <div className="overflow-hidden rounded-media border border-rule bg-navy">
      {framed ? (
        <div className="flex items-center gap-s2 px-s3 py-s2">
          {[0, 1, 2].map((dot) => (
            <span key={dot} aria-hidden="true" className="size-s2 shrink-0 rounded-chip bg-navy-rule" />
          ))}
          <span className="ml-s2 min-w-0 truncate font-mono text-label text-on-navy-2">{frameAddress(project)}</span>
        </div>
      ) : null}
      <div className="aspect-16/10 overflow-hidden bg-sunken">
        <div className="size-full transition-transform duration-(--dur-hover) ease-out motion-safe:group-hover:scale-[1.03] [&>img]:h-full [&>img]:object-cover [&>img]:object-top">
          <MediaImage asset={asset} sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" />
        </div>
      </div>
    </div>
  );
}

/** A medium project card, used in the grid on /projects and under "Related work" (FR-005, FR-013). */
export function ProjectCard({ project, headingLevel: Heading }: { project: ProjectSummary; headingLevel: "h2" | "h3" }) {
  const href = `/projects/${project.slug}`;
  return (
    <article
      data-sheet-origin
      className="group relative flex w-full min-w-0 flex-col items-start gap-s3 rounded-card border border-rule bg-surface p-s4 shadow-card transition-[translate,border-color] duration-(--dur-hover) ease-out after:pointer-events-none after:absolute after:inset-0 after:rounded-card after:opacity-0 after:shadow-card-hover after:transition-opacity after:duration-(--dur-hover) hover:border-accent hover:after:opacity-100 motion-safe:hover:-translate-y-1"
    >
      <div className="w-full">
        <Thumbnail project={project} />
      </div>
      <p className="flex flex-wrap gap-s2">
        <Chip>{categoryLabels[project.category] ?? project.category}</Chip>
        {project.status ? <Chip className="border-transparent bg-accent-wash text-accent-strong">{statusLabels[project.status]}</Chip> : null}
      </p>
      <Heading className="text-subheading wrap-break-word">
        <Link href={href} scroll={false} className="underline-offset-4 hover:underline">
          {project.title}
        </Link>
      </Heading>
      {project.summary ? <p className="line-clamp-3 text-small">{project.summary}</p> : null}
      {project.technologies.length ? (
        <ul className="flex flex-wrap gap-x-s4 gap-y-s2">
          {project.technologies.slice(0, 4).map((technology) => (
            <li key={technology.slug}>
              <TechLogo name={technology.name} />
            </li>
          ))}
        </ul>
      ) : null}
      <p className="mt-auto flex flex-wrap gap-s3 pt-s2">
        <Button href={href} scroll={false}>
          Show details<span className="sr-only">: {project.title}</span>
        </Button>
        {project.repoUrl ? (
          <Button variant="outline" href={project.repoUrl} target="_blank" rel="noopener noreferrer">
            View code
            <Icon icon={ArrowUpRight} size="inline" />
            <span className="sr-only">of {project.title} (opens in new tab)</span>
          </Button>
        ) : null}
      </p>
    </article>
  );
}
