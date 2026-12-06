import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A small outlined label, for example a project status or a coursework item. 2 px radius, no fill. */
export function Tag({ children, tone = "default", className }: { children: ReactNode; tone?: "default" | "on-navy"; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-control border px-s2 py-s1 text-label",
        tone === "on-navy" ? "border-navy-rule text-on-navy-2" : "border-control text-ink-2",
        className,
      )}
    >
      {children}
    </span>
  );
}
