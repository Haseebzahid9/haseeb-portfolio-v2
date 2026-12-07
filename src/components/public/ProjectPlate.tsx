import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import Link from "next/link";
import { Button } from "@/components/public/Button";
import { MediaImage } from "@/components/public/CaseStudyBody";
import { Icon } from "@/components/ui/Icon";
import { Tag } from "@/components/ui/Tag";
import { TechLogo } from "@/components/ui/TechLogo";
import { yearRange } from "@/lib/format";
import { statusLabels, type PlateProject } from "@/lib/projects";

export const plateNumber = (number: number) => String(number).padStart(2, "0");

/**
 * A featured project as a full-width plate: facts on 5 columns, its media on 7, one button at the bottom right
 * (Addendum 02 section 5.4, FR-004, FR-005). The media comes first on small screens.
 */
export function ProjectPlate({ project, number }: { project: PlateProject; number: number }) {
  const href = `/projects/${project.slug}`;
  const facts = [project.role, yearRange(project.periodStart, project.periodEnd, project.isOngoing)].filter(Boolean);
  return (
    <article data-sheet-origin className="grid gap-s5 border-t border-ink py-s7 lg:grid-cols-12 lg:gap-x-s5">
      <div className="order-2 flex min-w-0 flex-col items-start gap-s4 lg:order-1 lg:col-span-5">
        <p className="tabular font-mono text-small text-ink-3">{plateNumber(number)}</p>
        <h3 className="text-heading wrap-break-word">
          <Link href={href} scroll={false} className="underline-offset-4 hover:underline">
            {project.title}
          </Link>
        </h3>
        {project.summary ? <p className="max-w-reading text-body">{project.summary}</p> : null}
        {facts.length ? <p className="text-small text-ink-2">{facts.join(", ")}</p> : null}
        {project.technologies.length ? (
          <ul className="flex flex-wrap gap-x-s4 gap-y-s2">
            {project.technologies.slice(0, 6).map((technology) => (
              <li key={technology.slug}>
                <TechLogo name={technology.name} />
              </li>
            ))}
          </ul>
        ) : null}
        {project.status ? <Tag>{statusLabels[project.status]}</Tag> : null}
      </div>
      <div className="order-1 flex min-w-0 flex-col gap-s4 lg:order-2 lg:col-span-7">
        <div className="aspect-16/10 overflow-hidden border border-ink bg-sunken [&>img]:h-full [&>img]:object-cover [&>img]:object-top">
          <MediaImage asset={project.cover} sizes="(min-width: 1024px) 700px, 100vw" />
        </div>
        <Button variant="outline" href={href} scroll={false} className="mt-auto self-end">
          Open project<span className="sr-only">: {project.title}</span>
          <Icon icon={ArrowUpRight} size="inline" />
        </Button>
      </div>
    </article>
  );
}
