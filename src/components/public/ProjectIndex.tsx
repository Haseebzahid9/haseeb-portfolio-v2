import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import Link from "next/link";
import { plateNumber } from "@/components/public/ProjectPlate";
import { Icon } from "@/components/ui/Icon";
import { TechMark } from "@/components/ui/TechLogo";
import { categoryLabels, type ProjectSummary } from "@/lib/projects";

/**
 * Every published project that has no plate, as a compact numbered list (Addendum 02 section 5.4). Numbers continue
 * after the plates. The title link covers the whole row.
 */
export function ProjectIndex({ projects, start }: { projects: ProjectSummary[]; start: number }) {
  return (
    <ol aria-label="Project index" className="border-t border-ink">
      {projects.map((project, index) => (
        <li
          key={project.slug}
          data-sheet-origin
          className="group relative grid grid-cols-[auto_1fr_auto] items-baseline gap-x-s4 gap-y-s2 border-b border-rule py-s4 lg:grid-cols-12 lg:gap-x-s5"
        >
          <span aria-hidden="true" className="tabular font-mono text-small text-ink-3 lg:col-span-1">
            {plateNumber(start + index)}
          </span>
          <h3 className="min-w-0 text-body font-semibold wrap-break-word lg:col-span-4">
            <Link
              href={`/projects/${project.slug}`}
              scroll={false}
              className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
            >
              {project.title}
            </Link>
          </h3>
          <p className="tabular col-start-2 row-start-2 text-small text-ink-2 lg:col-span-3 lg:col-start-6 lg:row-start-1">
            {[categoryLabels[project.category] ?? project.category, project.periodStart?.slice(0, 4)]
              .filter(Boolean)
              .join(", ")}
          </p>
          <ul className="col-start-2 row-start-3 flex flex-wrap gap-s3 text-ink-2 lg:col-span-3 lg:col-start-9 lg:row-start-1">
            {project.technologies.slice(0, 5).map((technology) => (
              <li key={technology.slug} className="flex">
                <TechMark name={technology.name} size={16} />
                <span className="sr-only">{technology.name}</span>
              </li>
            ))}
          </ul>
          <span className="col-start-3 row-start-1 justify-self-end lg:col-span-1 lg:col-start-12">
            <Icon icon={ArrowUpRight} size="inline" />
          </span>
        </li>
      ))}
    </ol>
  );
}
