import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Redesign v4 card system (owner decision 3, Amendment 1). One shell, seven anatomies, so each section looks like
 * itself. States: default (soft shadow), hover (4px lift, teal border, stronger shadow, icon circle fills teal),
 * focus (outline on the control inside), active (teal border plus a left accent, timeline only).
 * The stronger shadow is a second layer that only fades in, so no shadow is ever animated.
 */
export function CardShell({ children, className, interactive = true, active = false }: { children: ReactNode; className?: string; interactive?: boolean; active?: boolean }) {
  return (
    <article
      className={cn(
        "group relative flex min-w-0 flex-col gap-s4 rounded-card border border-rule bg-surface p-s5 shadow-card",
        interactive &&
          "transition-[translate,border-color] duration-(--dur-hover) ease-out after:pointer-events-none after:absolute after:inset-0 after:rounded-card after:opacity-0 after:shadow-card-hover after:transition-opacity after:duration-(--dur-hover) hover:border-accent hover:after:opacity-100 motion-safe:hover:-translate-y-1",
        // vibe-ignore: Addendum 03 section 7 allows the left accent on the current timeline card only
        active && "border-l-4 border-l-accent",
        className,
      )}
    >
      {children}
    </article>
  );
}

/** 40px circular holder. Pass an icon or a logo, never initials. */
export function IconCircle({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="inline-grid size-icon shrink-0 place-items-center rounded-chip bg-accent-wash text-accent-strong transition-colors duration-(--dur-hover) group-hover:bg-accent group-hover:text-on-accent"
    >
      {children}
    </span>
  );
}

export function Chip({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-s2 rounded-chip border border-rule px-s3 py-s1 text-label text-ink-2", className)}>{children}</span>;
}

function Head({ icon, title, meta, aside }: { icon: ReactNode; title: string; meta: ReactNode; aside?: ReactNode }) {
  return (
    <div className="flex items-start gap-s4">
      <IconCircle>{icon}</IconCircle>
      <div className="min-w-0 flex-1">
        <h3 className="text-subheading">{title}</h3>
        <p className="text-small text-ink-2">{meta}</p>
      </div>
      {aside}
    </div>
  );
}

const chips = (items: string[]) => (
  <ul className="flex flex-wrap gap-s2">
    {items.map((item) => (
      <li key={item}>
        <Chip>{item}</Chip>
      </li>
    ))}
  </ul>
);

export function ExperienceCard({ icon, role, company, type, dates, location, bullets, stack, active }: { icon: ReactNode; role: string; company: string; type: string; dates: string; location: string; bullets: string[]; stack: string[]; active?: boolean }) {
  return (
    <CardShell active={active}>
      <Head icon={icon} title={role} meta={company} aside={<Chip>{type}</Chip>} />
      <p className="font-mono text-label text-ink-3">
        {dates}, {location}
      </p>
      <ul className="list-disc space-y-s2 pl-s5 text-body">
        {bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>
      {chips(stack)}
    </CardShell>
  );
}

export function EducationCard({ icon, degree, institution, years, coursework }: { icon: ReactNode; degree: string; institution: string; years: string; coursework: string[] }) {
  return (
    <CardShell>
      <Head icon={icon} title={degree} meta={institution} />
      <p className="font-mono text-label text-ink-3">{years}</p>
      {chips(coursework)}
    </CardShell>
  );
}

export function CertificateCard({ icon, name, issuer, actions }: { icon: ReactNode; name: string; issuer: string; actions?: ReactNode }) {
  return (
    <CardShell className="h-full">
      <Head icon={icon} title={name} meta={issuer} />
      {actions ? <div className="mt-auto flex gap-s4 border-t border-rule pt-s4">{actions}</div> : null}
    </CardShell>
  );
}

export function TechGroupCard({ icon, category, items }: { icon: ReactNode; category: string; items: { name: string; usedIn?: string }[] }) {
  return (
    <CardShell className="h-full">
      <div className="flex items-center gap-s4">
        <IconCircle>{icon}</IconCircle>
        <h3 className="text-subheading">{category}</h3>
      </div>
      <ul className="divide-y divide-rule">
        {items.map((item) => (
          <li key={item.name} className="py-s3">
            <p className="text-body">{item.name}</p>
            {item.usedIn ? <p className="text-small text-ink-3">Used in {item.usedIn}</p> : null}
          </li>
        ))}
      </ul>
    </CardShell>
  );
}

export function ResumeCard({ preview, updated, actions }: { preview: ReactNode; updated: string; actions: ReactNode }) {
  return (
    <CardShell className="mx-auto w-full max-w-form items-center text-center">
      <div className="w-3/5 overflow-hidden rounded-media border border-rule bg-sunken">
        <div className="transition-transform duration-(--dur-hover) ease-out motion-safe:group-hover:scale-[1.03]">{preview}</div>
      </div>
      <h3 className="text-subheading">Resume</h3>
      <p className="font-mono text-label text-ink-3">{updated}</p>
      <div className="flex flex-wrap justify-center gap-s3">{actions}</div>
    </CardShell>
  );
}

/** Admin: a titled working surface. It holds tables and forms, so it never lifts. */
export function AdminPanel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <CardShell interactive={false} className="gap-s3 p-s4">
      <div className="flex items-center justify-between gap-s3 border-b border-rule pb-s3">
        <h3 className="text-body font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </CardShell>
  );
}

export function AdminStat({ icon, label, value, note }: { icon: ReactNode; label: string; value: ReactNode; note: string }) {
  return (
    <CardShell className="flex-row items-center p-s4">
      <IconCircle>{icon}</IconCircle>
      <div className="min-w-0">
        <p className="text-label text-ink-2">{label}</p>
        <p className="font-mono text-metric tabular-nums">{value}</p>
        <p className="text-label text-ink-3">{note}</p>
      </div>
    </CardShell>
  );
}
