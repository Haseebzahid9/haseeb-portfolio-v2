import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Heading on columns 1 to 3 and content from column 4 at lg and above, stacked below that (UI_UX 8.3).
 * Sections are spaced with space-8 and space-9 only (UI_UX 6.4).
 */
export function Section({
  id,
  title,
  children,
  wide = false,
}: {
  id: string;
  title: string;
  children: ReactNode;
  /** Content spans columns 4 to 12 instead of 4 to 9. */
  wide?: boolean;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="container-page pt-s8 lg:pt-s9">
      <div className="grid gap-s5 lg:grid-cols-12">
        <h2 id={`${id}-heading`} className="text-heading lg:col-span-3">
          {title}
        </h2>
        <div className={cn("min-w-0", wide ? "lg:col-span-9" : "lg:col-span-6")}>{children}</div>
      </div>
    </section>
  );
}
