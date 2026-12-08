"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";
import { ease, motionV4 } from "@/components/motion/timing";

/**
 * Counts up to a real number once, when it comes into view. The server renders the final value and screen readers
 * only ever hear that value; with reduced motion nothing moves.
 */
export function CountUp({ value, label }: { value: number; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node || reduce || typeof IntersectionObserver === "undefined") return;
    let controls: ReturnType<typeof animate> | undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      controls = animate(0, value, { duration: motionV4.count, ease: ease.out, onUpdate: (v) => setShown(Math.round(v)) });
    });
    observer.observe(node);
    return () => {
      observer.disconnect();
      controls?.stop();
    };
  }, [value, reduce]);

  return (
    <span ref={ref} className="tabular-nums">
      <span aria-hidden="true">{reduce ? value : shown}</span>
      <span className="sr-only">
        {value} {label}
      </span>
    </span>
  );
}

/** A circular share of a real total, for example items that still need review. */
export function ProgressRing({ value, total, label, size = 64 }: { value: number; total: number; label: string; size?: number }) {
  const share = total > 0 ? Math.min(1, Math.max(0, value / total)) : 0;
  const r = 28;
  const around = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} role="img" aria-label={`${label}: ${value} of ${total}`} className="shrink-0">
      <circle cx="32" cy="32" r={r} fill="none" strokeWidth="6" className="stroke-sunken" />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={around}
        strokeDashoffset={around * (1 - share)}
        transform="rotate(-90 32 32)"
        className="stroke-accent"
      />
    </svg>
  );
}
