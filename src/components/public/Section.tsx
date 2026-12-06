import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * A page section with its heading and optional intro line (FR-121). "side" puts the heading on columns 1 to 3
 * and the content on 4 to 9 (UI_UX 8.3). "stacked" puts the heading above a full-width row grid (Addendum 01
 * section 3). Sections are spaced with space-8 and space-9 only (UI_UX 6.4).
 */
export function Section({
  tone = "paper",
  id,
  title,
  intro,
  action,
  layout = "stacked",
  children,
  className,
}: {
  id: string;
  title: string;
  intro?: string;
  /** A link aligned with the heading, such as "All projects". */
  action?: ReactNode;
  layout?: "side" | "stacked";
  /** The band behind the section. Paper and surface alternate; navy is used at most once a page. */
  tone?: "paper" | "surface" | "navy";
  children: ReactNode;
  className?: string;
}) {
  const side = layout === "side";
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={cn(tone === "surface" && "bg-surface", tone === "navy" && "bg-navy text-on-navy")}
    >
      <div className={cn("container-page grid gap-s5 pt-s8 lg:pt-s9", tone !== "paper" && "pb-s8 lg:pb-s9", side && "lg:grid-cols-12", className)}>
        <div className={cn("flex flex-wrap items-baseline justify-between gap-s4", side && "lg:col-span-3 lg:block")}>
          <div>
            <h2 id={`${id}-heading`} className="text-heading">
              {title}
            </h2>
            {intro ? (
              <p className={cn("mt-s2 max-w-reading text-body", tone === "navy" ? "text-on-navy-2" : "text-ink-2")}>{intro}</p>
            ) : null}
          </div>
          {action}
        </div>
        <div className={cn("min-w-0", side && "lg:col-span-6")}>{children}</div>
      </div>
    </section>
  );
}
