import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";

export type ReportColumn = { label: string; numeric?: boolean };

/** A titled report block: heading, then a plain table with numbers right-aligned in tabular figures. */
export function ReportTable({
  id,
  title,
  note,
  columns,
  rows,
  empty = "No visits in this period.",
}: {
  id: string;
  title: string;
  note?: ReactNode;
  columns: ReportColumn[];
  rows: ReactNode[][];
  empty?: string;
}) {
  return (
    <section aria-labelledby={id} className="min-w-0 rounded-card border border-rule bg-surface p-s5 shadow-card">
      <h2 id={id} className="text-subheading">
        {title}
      </h2>
      {note ? <p className="mt-s1 text-small text-ink-2">{note}</p> : null}
      {rows.length ? (
        <div className="mt-s3 overflow-x-auto">
          <table aria-labelledby={id} className="w-full border-collapse text-small">
            <thead>
              <tr className="border-b border-ink">
                {columns.map((column) => (
                  <th
                    key={column.label}
                    scope="col"
                    className={cn("py-s2 pr-s4 font-medium last:pr-0", column.numeric ? "text-right" : "text-left")}
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r} className="border-b border-rule">
                  {row.map((cell, c) =>
                    c === 0 ? (
                      <th key={c} scope="row" className="max-w-80 truncate py-s2 pr-s4 text-left font-normal">
                        {cell}
                      </th>
                    ) : (
                      <td
                        key={c}
                        className={cn("py-s2 pr-s4 last:pr-0", columns[c]?.numeric && "tabular text-right whitespace-nowrap")}
                      >
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-s3 text-small text-ink-2">{empty}</p>
      )}
    </section>
  );
}

/** Placeholder with the shape of a report table, shown while its numbers load. */
export function ReportSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Loading" className="flex flex-col gap-s3">
      <Skeleton className="h-s5 w-40" />
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className="h-s4 w-full" />
      ))}
    </div>
  );
}
