import { cn } from "@/lib/cn";

/**
 * A loading placeholder. Give it the width and height of the final element so the layout does not move when the
 * content arrives. It pulses its opacity; there is no gradient shimmer (Addendum 02 section 2). The pulse stops with
 * reduced motion (globals.css).
 */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("skeleton-pulse bg-sunken", className)} />;
}

/** Lines of text at the body size, the last one shorter. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cn("flex flex-col gap-s2", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={cn("h-s4", i === lines - 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}
