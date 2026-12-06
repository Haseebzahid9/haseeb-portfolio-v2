import type { CSSProperties, ReactNode } from "react";
import { siGithub } from "simple-icons";
import { categoryLabels, type ProjectSummary } from "@/lib/projects";
import type { PublicSettings } from "@/lib/schemas/settings";
import { ArrowUpRight, AvailabilityDot, HNode, PortraitDrawing, TechMark } from "./parts";

/**
 * Concept variants for Task 3: two heroes, two project plates, a font specimen. They read real content through the
 * same loaders as the live site. The display font arrives through the --display variable set by ConceptFrame.
 */

export type Counts = { projects: number; internships: number; technologies: number; certificates: number };

const display = "[font-family:var(--display)]";

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const countsSentence = (c: Counts) =>
  `${plural(c.projects, "project")}, ${plural(c.internships, "internship")}, ${plural(c.technologies, "technology", "technologies")}, ${plural(c.certificates, "certificate")}.`;

function availabilityLine(settings: PublicSettings) {
  const a = settings.availability;
  return a?.detail ? `Open to ${a.state === "internships" ? "internships" : a.state}, ${a.detail}` : null;
}

/** A plain button. The real one (Task 5) has a 2px radius, three variants and focus styles from the token file. */
function ConceptButton({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) {
  return (
    <a
      href={href}
      className={
        "inline-flex min-h-target items-center justify-center gap-s2 rounded-control px-s4 text-small font-medium " +
        "transition-colors duration-(--dur-1) " +
        (primary
          ? "bg-accent text-on-accent hover:bg-accent-strong"
          : "border border-control text-ink hover:border-ink")
      }
    >
      {children}
    </a>
  );
}

function ProfileLinks({ settings }: { settings: PublicSettings }) {
  const items = (settings.social?.items ?? []).filter((i) => i.visible);
  return (
    <ul className="flex flex-wrap gap-x-s5 gap-y-s2 text-small">
      {items.map((item) => (
        <li key={item.platform}>
          <a href={item.url} className="inline-flex min-h-target items-center gap-s2 text-ink underline-offset-4 hover:text-accent-strong hover:underline">
            {item.platform === "github" ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="currentColor" className="text-ink-2">
                <path d={siGithub.path} />
              </svg>
            ) : null}
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

const Initials = () => <span className={`text-title text-ink-2 ${display}`}>HR</span>;

/** Hero A: statement and portrait side by side. The portrait drawing is the one memorable object. */
export function HeroA({ settings, counts }: { settings: PublicSettings; counts: Counts }) {
  const id = settings.identity;
  const labels = (settings.hero_labels?.items ?? []).map((i) => i.text);
  return (
    <section className="bg-paper">
      <div className="container-page grid gap-s7 py-s8 lg:grid-cols-12 lg:items-center lg:gap-x-s5 lg:py-s9">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <p className="flex items-center gap-s2 text-small text-ink-2">
            <AvailabilityDot />
            {availabilityLine(settings)}
          </p>
          <p className="mt-s6 text-subheading" translate="no">
            {id?.displayName}
          </p>
          <h1 className={`mt-s2 text-display ${display}`}>{id?.roleStatement}</h1>
          <p className="mt-s5 max-w-reading text-lead text-ink-2">{id?.heroIntro}</p>
          <div className="mt-s6 flex flex-wrap gap-s3">
            <ConceptButton href="#plates" primary>
              View projects
            </ConceptButton>
            <ConceptButton href="/resume/download">Download CV</ConceptButton>
          </div>
          <div className="mt-s5">
            <ProfileLinks settings={settings} />
          </div>
          <p className="mt-s5 text-small text-ink-2">{countsSentence(counts)}</p>
        </div>
        <div className="order-1 lg:order-2 lg:col-span-5">
          <PortraitDrawing labels={[labels[0] ?? "", labels[1] ?? ""]}>
            <Initials />
          </PortraitDrawing>
        </div>
      </div>
    </section>
  );
}

/**
 * Hero B: the page opens as a drawing sheet. A frame, the statement across most of the width, the portrait in its own
 * cell, and a title block along the bottom that carries the facts a drawing would carry.
 */
export function HeroB({ settings, counts }: { settings: PublicSettings; counts: Counts }) {
  const id = settings.identity;
  const labels = (settings.hero_labels?.items ?? []).map((i) => i.text);
  const block: [string, string | undefined][] = [
    ["Name", id?.displayName],
    ["Studying", [id?.programme, id?.institution].filter(Boolean).join(", ")],
    ["Based in", id?.location],
    ["Open to", availabilityLine(settings)?.replace(/^Open to /, "")],
  ];
  return (
    <section className="bg-paper">
      <div className="container-page py-s8 lg:py-s9">
        <div className="border border-ink">
          <div className="grid divide-y divide-ink lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="p-s5 lg:col-span-8 lg:p-s8">
              <p className="flex items-center gap-s2 text-small text-ink-2">
                <AvailabilityDot />
                {availabilityLine(settings)}
              </p>
              <h1 className={`mt-s6 text-display ${display}`}>{id?.roleStatement}</h1>
              <p className="mt-s5 max-w-reading text-lead text-ink-2">{id?.heroIntro}</p>
              <div className="mt-s6 flex flex-wrap gap-s3">
                <ConceptButton href="#plates" primary>
                  View projects
                </ConceptButton>
                <ConceptButton href="/resume/download">Download CV</ConceptButton>
              </div>
            </div>
            <div className="grid place-items-center p-s5 lg:col-span-4 lg:p-s6">
              <PortraitDrawing size="small" labels={[labels[0] ?? "", labels[1] ?? ""]}>
                <Initials />
              </PortraitDrawing>
            </div>
          </div>
          <dl className="grid divide-y divide-ink border-t border-ink sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
            {block.map(([term, value]) =>
              value ? (
                <div key={term} className="p-s4">
                  <dt className="text-label text-ink-3">{term}</dt>
                  <dd className="mt-s1 text-small">{value}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </div>
        <div className="mt-s4 flex flex-wrap items-center justify-between gap-s4">
          <p className="text-small text-ink-2">{countsSentence(counts)}</p>
          <ProfileLinks settings={settings} />
        </div>
      </div>
    </section>
  );
}

/**
 * The cover a project gets while it has no screenshot or demo: navy with the H node and a sheet number. The title is
 * not repeated here because the plate already shows it next to the cover.
 */
function GeneratedCover({ number, className }: { number: number; className?: string }) {
  return (
    <div className={`relative flex items-start justify-between bg-ink p-s5 text-paper lg:p-s6 ${className ?? ""}`}>
      <HNode className="size-s8 text-paper" />
      <p className={`text-title tabular-nums ${display}`}>{String(number).padStart(2, "0")}</p>
    </div>
  );
}

function StackList({ project, max = 5 }: { project: ProjectSummary; max?: number }) {
  return (
    <ul className="flex flex-wrap gap-x-s4 gap-y-s2">
      {project.technologies.slice(0, max).map((t) => (
        <li key={t.slug}>
          <TechMark name={t.name} />
        </li>
      ))}
    </ul>
  );
}

function OpenButton({ project }: { project: ProjectSummary }) {
  return (
    <a
      href={`/projects/${project.slug}`}
      className="inline-flex min-h-target items-center gap-s2 rounded-control border border-control px-s4 text-small font-medium text-ink transition-colors duration-(--dur-1) hover:border-ink"
    >
      Open project
      <ArrowUpRight />
    </a>
  );
}

function PlateFacts({ project }: { project: ProjectSummary }) {
  const year = project.periodStart?.slice(0, 4);
  const facts = [categoryLabels[project.category], project.role, year].filter(Boolean);
  return facts.length ? <p className="text-small text-ink-2">{facts.join(", ")}</p> : null;
}

/** Plate 1: the specified layout. Text on 5 columns, the media frame on 7, the button at the bottom right. */
export function PlateSide({ project, number }: { project: ProjectSummary; number: number }) {
  return (
    <article className="grid gap-s6 border-t border-ink py-s7 lg:grid-cols-12 lg:gap-x-s5">
      <div className="flex flex-col gap-s4 lg:col-span-5">
        <p className="font-mono text-small tabular-nums text-ink-3">{String(number).padStart(2, "0")}</p>
        <h3 className={`text-heading ${display}`}>
          <a href={`/projects/${project.slug}`} className="hover:text-accent-strong">
            {project.title}
          </a>
        </h3>
        <p className="max-w-reading text-body text-ink-2">{project.summary}</p>
        <PlateFacts project={project} />
        <StackList project={project} />
      </div>
      <div className="lg:col-span-7">
        <GeneratedCover number={number} className="aspect-[16/10] border border-ink" />
        <div className="mt-s4 flex justify-end">
          <OpenButton project={project} />
        </div>
      </div>
    </article>
  );
}

/** Plate 2: the media frame runs the full width like a drawing sheet, with a title strip underneath. */
export function PlateStrip({ project, number }: { project: ProjectSummary; number: number }) {
  return (
    <article className="border-t border-ink py-s7">
      <GeneratedCover number={number} className="aspect-[16/6] border border-ink" />
      <div className="grid divide-y divide-ink border border-t-0 border-ink lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="flex gap-s4 p-s4 lg:col-span-5">
          <p className="font-mono text-small tabular-nums text-ink-3">{String(number).padStart(2, "0")}</p>
          <h3 className={`text-subheading ${display}`}>
            <a href={`/projects/${project.slug}`} className="hover:text-accent-strong">
              {project.title}
            </a>
          </h3>
        </div>
        <div className="p-s4 lg:col-span-4">
          <p className="text-small text-ink-2">{project.summary}</p>
          <div className="mt-s3">
            <StackList project={project} max={4} />
          </div>
        </div>
        <div className="flex items-end justify-end p-s4 lg:col-span-3">
          <OpenButton project={project} />
        </div>
      </div>
    </article>
  );
}

export type FontCandidate = { key: string; name: string; traits: string; className: string; style?: CSSProperties };

/** One row per candidate, set at the real sizes of the type scale. */
export function FontRow({ font, statement, projectTitle }: { font: FontCandidate; statement: string; projectTitle: string }) {
  const face = { fontFamily: `var(--font-cand-${font.key})`, ...font.style };
  return (
    <li className="grid gap-s5 border-t border-ink py-s7 lg:grid-cols-12 lg:gap-x-s5">
      <div className="lg:col-span-3">
        <h3 className="text-subheading">{font.name}</h3>
        <p className="mt-s2 text-small text-ink-2">{font.traits}</p>
      </div>
      <div className="min-w-0 lg:col-span-9">
        <p className="text-display" style={face}>
          {statement}
        </p>
        <p className="mt-s5 text-heading" style={face}>
          {projectTitle}
        </p>
        <p className="mt-s4 text-title" style={face}>
          Haseeb Raza
        </p>
        <p className="mt-s4 text-subheading tabular-nums" style={face}>
          2023 to 2027, 8.6% MAPE, R2 0.927, 30 tests, 1,234 rows
        </p>
      </div>
    </li>
  );
}
