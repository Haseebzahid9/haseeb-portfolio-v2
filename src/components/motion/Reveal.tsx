"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Fades a block in and lifts it 16 px, once, when it first scrolls into view (320 ms, opacity and transform only).
 * The server renders the content visible, so nothing is hidden without JavaScript and nothing mismatches on
 * hydration. After mount, a block that starts below the fold is hidden and revealed when it comes into view. A block
 * already on screen, and every block with prefers-reduced-motion, is left alone. Use it for one or two blocks a page.
 */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"visible" | "hidden" | "shown">("visible");

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (node.getBoundingClientRect().top < window.innerHeight) return;
    setState("hidden");
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setState("shown");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} style={delay ? { transitionDelay: `${delay}ms` } : undefined} className={cn(state === "hidden" && "reveal-hidden", state === "shown" && "reveal-shown", className)}>
      {children}
    </div>
  );
}
