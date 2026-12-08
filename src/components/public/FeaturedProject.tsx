import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import Link from "next/link";
import { Button } from "@/components/public/Button";
import { ProjectMedia } from "@/components/public/ProjectMedia";
import { Chip } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { TechLogo } from "@/components/ui/TechLogo";
import { yearRange } from "@/lib/format";
import { categoryLabels, statusLabels, type PlateProject } from "@/lib/projects";
import { cn } from "@/lib/cn";

/** What the browser frame shows: the live address, else the repository, else a plain note. */
export function frameAddress(project: Pick<PlateProject, "demoUrl" | "repoUrl">) {
  const url = project.demoUrl ?? project.repoUrl;
  return url ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "local build";
}

/**
 * A featured project as a large horizontal card (Addendum 03 section 6.1, FR-004, FR-005): media on about 55% of the
 * width, switching side from card to card, text on the rest. On small screens the media comes first.
 */
export function FeaturedProject({ project, number }: { project: PlateProject; number: number }) {
  const href = `/projects/${project.slug}`;
  const facts = [project.role, yearRange(project.periodStart, project.periodEnd, project.isOngoing)].filter(Boolean);
  const mediaRight = number % 2 === 0;
  return (
    <article
      data-sheet-origin
      className="group relative grid gap-s5 rounded-card border border-rule bg-surface p-s4 shadow-card transition-[translate,border-color] duration-(--dur-hover) ease-out after:pointer-events-none after:absolute after:inset-0 after:rounded-card after:opacity-0 after:shadow-card-hover after:transition-opacity after:duration-(--dur-hover) hover:border-accent hover:after:opacity-100 motion-safe:hover:-translate-y-1 lg:grid-cols-20 lg:p-s5"
    >
      <div className={cn("min-w-0 lg:col-span-11", mediaRight && "lg:order-2")}>
        <ProjectMedia cover={project.cover} screens={project.screens ?? []} video={project.video} address={frameAddress(project)} project={project.slug} />
      </div>
      <div className="flex min-w-0 flex-col items-start justify-center gap-s4 lg:col-span-9">
        <p className="flex flex-wrap items-center gap-s3">
          <span className="font-mono text-small text-ink-3">{String(number).padStart(2, "0")}</span>
          <Chip>{categoryLabels[project.category] ?? project.category}</Chip>
          {project.status ? <Chip className="border-transparent bg-accent-wash text-accent-strong">{statusLabels[project.status]}</Chip> : null}
        </p>
        <h3 className="text-heading wrap-break-word">
          <Link href={href} scroll={false} className="underline-offset-4 hover:underline">
            {project.title}
          </Link>
        </h3>
        {project.summary ? <p className="text-body">{project.summary}</p> : null}
        {facts.length ? <p className="text-small text-ink-2">{facts.join(", ")}</p> : null}
        {project.highlights?.length ? (
          <ul className="list-disc space-y-s1 pl-s5 text-small">
            {project.highlights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        ) : null}
        {project.technologies.length ? (
          <ul className="flex flex-wrap gap-s2">
            {project.technologies.slice(0, 6).map((technology) => (
              <li key={technology.slug} className="rounded-chip border border-rule px-s3 py-s1">
                <TechLogo name={technology.name} />
              </li>
            ))}
          </ul>
        ) : null}
        <p className="flex flex-wrap items-center gap-s3">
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
          {project.demoUrl ? (
            <Button variant="text" href={project.demoUrl} target="_blank" rel="noopener noreferrer">
              Live demo<span className="sr-only"> of {project.title} (opens in new tab)</span>
            </Button>
          ) : null}
        </p>
      </div>
    </article>
  );
}
