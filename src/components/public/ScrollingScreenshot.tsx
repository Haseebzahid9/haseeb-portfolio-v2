"use client";

import { useEffect, useRef, type ReactNode } from "react";

const PX_PER_SECOND = 40;

/**
 * A full-page screenshot in a plain browser frame that scrolls slowly to the bottom (Addendum 02 section 5.4). It
 * waits while the visitor hovers, focuses or touches it, never moves with reduced motion, and scrolls by hand anytime.
 */
export function ScrollingScreenshot({
  label,
  controls,
  children,
}: {
  label: string;
  /** Shown at the end of the title bar, such as the page buttons of ScreenshotPager. */
  controls?: ReactNode;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const paused = useRef(false);

  useEffect(() => {
    const node = frame.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = performance.now();
    let position = node.scrollTop;
    let request = requestAnimationFrame(function step(now) {
      // The position is kept here because scrollTop drops fractions of a pixel.
      if (paused.current) position = node.scrollTop;
      else {
        position = Math.min(position + (PX_PER_SECOND * (now - last)) / 1000, node.scrollHeight - node.clientHeight);
        node.scrollTop = position;
      }
      last = now;
      request = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(request);
  }, []);

  const pause = () => (paused.current = true);
  const resume = () => (paused.current = false);

  return (
    <div className="border border-ink bg-sunken">
      <div className="flex min-h-target items-center gap-s3 border-b border-ink px-s3">
        <p className="min-w-0 flex-1 truncate py-s2 text-small text-ink-2">{label}</p>
        {controls}
      </div>
      <div
        ref={frame}
        tabIndex={0}
        role="region"
        aria-label={`Screenshot of ${label}`}
        className="aspect-16/10 overflow-y-auto"
        onPointerEnter={pause}
        onPointerLeave={resume}
        onPointerDown={pause}
        onFocus={pause}
        onBlur={resume}
      >
        {children}
      </div>
    </div>
  );
}
