import Link from "next/link";
import { DiagramPlate } from "@/components/public/DiagramPlate";
import { SpecBlock, type SpecItem } from "@/components/public/SpecBlock";
import { StatusMarker } from "@/components/public/StatusMarker";
import { Fact, Tbd } from "@/components/public/Tbd";
import { cn } from "@/lib/cn";
import { tbd, yearRange } from "@/lib/format";
import { categoryLabels, type ProjectSummary } from "@/lib/projects";

export type EntryLayout = "lead" | "row" | "compact";

const textColumns: Record<EntryLayout, string> = {
  lead: "lg:col-span-4 lg:col-start-9 lg:row-start-1",
  row: "lg:col-span-5 lg:col-start-1 lg:row-start-1",
  compact: "lg:col-span-7 lg:col-start-1 lg:row-start-1",
};

const visualColumns: Record<EntryLayout, string> = {
  lead: "lg:col-span-7 lg:col-start-1 lg:row-start-1",
  row: "lg:col-span-6 lg:col-start-7 lg:row-start-1",
  compact: "lg:col-span-4 lg:col-start-9 lg:row-start-1",
};

function specItems(p: ProjectSummary, layout: EntryLayout): SpecItem[] {
  const team = p.teamSize === null ? tbd("Team") : p.teamSize === 1 ? "Solo" : `Team of ${p.teamSize}`;
  const stack = p.technologies
    .slice(0, 4)
    .map((t) => t.name)
    .join(", ");
  const items: SpecItem[] = [
    { term: "Category", value: categoryLabels[p.category] ?? p.category },
    {
      term: "Period",
      numeric: true,
      value: <Fact value={yearRange(p.periodStart, p.periodEnd, p.isOngoing) ?? tbd("Period")} />,
    },
    { term: "Stack", value: <Fact value={stack || tbd("Stack")} /> },
    { term: "Status", value: <StatusMarker status={p.status} /> },
  ];
  if (layout !== "lead") return items;
  return [
    { term: "Role", value: <Fact value={p.role ?? tbd("Role")} /> },
    { term: "Team", value: <Fact value={team} /> },
    ...items,
  ];
}

/** A project as an entry, not a card: a visual and a text column (UI_UX 7.10, 8.4, FR-005). */
export function ProjectEntry({
  project,
  layout,
  headingLevel: Heading,
}: {
  project: ProjectSummary;
  layout: EntryLayout;
  headingLevel: "h2" | "h3";
}) {
  const href = `/work/${project.slug}`;
  return (
    <article className="group grid gap-s5 lg:grid-cols-12 lg:items-start">
      {/* The visual repeats the title link, so it is skipped by keyboard and screen readers. */}
      <Link href={href} tabIndex={-1} aria-hidden="true" className={cn("block min-w-0", visualColumns[layout])}>
        <DiagramPlate>
          {/* Uploaded covers arrive with the admin media tab (Phase 5). */}
          <div className={cn("flex items-center justify-center", layout === "compact" ? "aspect-4/3" : "aspect-16/10")}>
            <Tbd className="text-small">Screenshot or diagram</Tbd>
          </div>
        </DiagramPlate>
      </Link>
      <div className={cn("flex min-w-0 flex-col gap-s4", textColumns[layout])}>
        <Heading className="text-subheading wrap-break-word">
          <Link href={href} className="underline-offset-4 group-hover:underline">
            {project.title}
          </Link>
        </Heading>
        <p className="text-body">{project.summary ?? <Tbd>One line about this project</Tbd>}</p>
        <SpecBlock items={specItems(project, layout)} />
        {layout === "lead" ? (
          <Link href={href} className="text-link self-start text-small">
            Read case study<span className="sr-only">: {project.title}</span>
          </Link>
        ) : null}
      </div>
    </article>
  );
}
