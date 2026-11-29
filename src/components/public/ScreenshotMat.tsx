import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Screenshot on a sunken mat, no device frame, tilt or shadow (UI_UX 7.11). Caption sits below the mat. */
export function ScreenshotMat({
  children,
  caption,
  className,
}: {
  children: ReactNode;
  caption?: ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("m-0", className)}>
      <div className="rounded-plate bg-sunken p-s4 lg:p-s5">{children}</div>
      {caption ? <figcaption className="mt-s2 text-small text-ink-3">{caption}</figcaption> : null}
    </figure>
  );
}
