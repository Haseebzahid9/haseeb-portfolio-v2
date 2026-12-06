import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** `numeric` lines up figures. It is opt-in because this font also widens commas with tabular numerals. */
export type SpecItem = { term: string; value: ReactNode; numeric?: boolean };

/**
 * Aligned definition list for Role, Team, Period, Stack, Status (UI_UX 4, 8.4).
 * Terms use the label size in ink-3, values the small size in ink. Dates line up with tabular numerals.
 */
export function SpecBlock({ items: all, className }: { items: SpecItem[]; className?: string }) {
  // Rows without a value are left out, never shown empty.
  const items = all.filter((item) => item.value !== null && item.value !== undefined && item.value !== false);
  if (!items.length) return null;
  return (
    <dl className={cn("grid grid-cols-[max-content_1fr] gap-x-s5 gap-y-s2", className)}>
      {items.map((item) => (
        <div key={item.term} className="col-span-2 grid grid-cols-subgrid">
          <dt className="text-label font-medium text-ink-3">{item.term}</dt>
          <dd className={cn("text-small text-ink", item.numeric && "tabular")}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
