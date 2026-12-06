"use client";

import { cloneElement, useEffect, useId, useState, type ReactElement } from "react";
import { cn } from "@/lib/cn";

/**
 * A short text hint for a control that already has a visible or accessible name. It shows on hover and on keyboard
 * focus, hides on Escape, and is linked with aria-describedby. It never holds anything the person must read; on touch
 * screens the same text should also exist in the page. Fades in with opacity only.
 */
export function Tooltip({ text, children, className }: { text: string; children: ReactElement<{ "aria-describedby"?: string }>; className?: string }) {
  const id = useId();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!shown) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setShown(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shown]);

  return (
    <span
      className={cn("relative inline-flex", className)}
      onMouseEnter={() => setShown(true)}
      onMouseLeave={() => setShown(false)}
      onFocus={() => setShown(true)}
      onBlur={() => setShown(false)}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span
        role="tooltip"
        id={id}
        className={cn(
          "pointer-events-none absolute top-full left-0 z-10 mt-s1 border border-rule bg-surface px-s2 py-s1 text-small whitespace-nowrap text-ink-2 transition-opacity duration-(--dur-2) ease-out",
          shown ? "opacity-100" : "opacity-0",
        )}
      >
        {text}
      </span>
    </span>
  );
}
