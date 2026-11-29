import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Annotation = { n: number; x: number; y: number; note: string };

/**
 * Diagram on a white plate with a 1 px ink frame (UI_UX 7.11). Annotation markers are HTML placed over
 * the image by fractional coordinates, and every note is also listed below, so notes stay readable
 * on small screens and for screen readers. Popovers on lg and above arrive with the case-study phase.
 */
export function DiagramPlate({
  children,
  caption,
  annotations = [],
  className,
}: {
  children: ReactNode;
  caption?: ReactNode;
  annotations?: Annotation[];
  className?: string;
}) {
  return (
    <figure className={cn("m-0", className)}>
      <div className="rounded-plate border border-ink bg-surface p-s5">
        <div className="relative">
          {children}
          {annotations.map((a) => (
            <span
              key={a.n}
              aria-hidden="true"
              className="tabular absolute flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-note bg-surface text-label font-medium text-note"
              style={{ left: `${a.x * 100}%`, top: `${a.y * 100}%` }}
            >
              {a.n}
            </span>
          ))}
        </div>
        {annotations.length > 0 ? (
          <ol className="mt-s5 flex flex-col gap-s2 border-t border-rule pt-s4">
            {annotations.map((a) => (
              <li key={a.n} className="flex gap-s3 text-small text-ink-2">
                <span className="tabular w-s5 shrink-0 font-medium text-note">{a.n}</span>
                <span>{a.note}</span>
              </li>
            ))}
          </ol>
        ) : null}
      </div>
      {caption ? <figcaption className="mt-s2 text-small text-ink-3">{caption}</figcaption> : null}
    </figure>
  );
}
