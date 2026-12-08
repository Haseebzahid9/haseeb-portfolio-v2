import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
import { Button } from "@/components/public/Button";
import { Chip } from "@/components/ui/Cards";
import { Icon } from "@/components/ui/Icon";
import { TechLogo } from "@/components/ui/TechLogo";
import { yearRange } from "@/lib/format";
import { categoryLabels, statusLabels } from "@/lib/projects";
import type { CaseStudy } from "@/server/content";

/** Category, status, role, technologies and links: the facts at the top of the project sheet. Empty ones are left out. */
export function ProjectMeta({ project }: { project: CaseStudy }) {
  const facts = [project.role, yearRange(project.periodStart, project.periodEnd, project.isOngoing)].filter(Boolean);
  const links = [
    ...(project.repoUrl ? [{ label: "View code", url: project.repoUrl }] : []),
    ...(project.demoUrl ? [{ label: "Live demo", url: project.demoUrl }] : []),
    ...project.links,
  ];
  return (
    <div className="flex flex-col items-start gap-s4">
      <p className="flex flex-wrap gap-s2">
        <Chip>{categoryLabels[project.category] ?? project.category}</Chip>
        {project.status ? <Chip className="border-transparent bg-accent-wash text-accent-strong">{statusLabels[project.status]}</Chip> : null}
      </p>
      {facts.length ? <p className="max-w-reading text-small text-ink-2">{facts.join(", ")}</p> : null}
      {project.technologies.length ? (
        <ul aria-label="Technologies" className="flex flex-wrap gap-s2">
          {project.technologies.map((technology) => (
            <li key={technology.slug} className="rounded-chip border border-rule bg-surface px-s3 py-s1">
              <TechLogo name={technology.name} />
            </li>
          ))}
        </ul>
      ) : null}
      {links.length ? (
        <p className="flex flex-wrap gap-s3">
          {links.map((link, index) => (
            <Button key={link.url} variant={index === 0 ? "primary" : "outline"} href={link.url} target="_blank" rel="noopener noreferrer">
              {link.label}
              <Icon icon={ArrowUpRight} size="inline" />
              <span className="sr-only">(opens in new tab)</span>
            </Button>
          ))}
        </p>
      ) : project.linksNote ? (
        <p className="text-small text-ink-2">{project.linksNote}</p>
      ) : null}
    </div>
  );
}
