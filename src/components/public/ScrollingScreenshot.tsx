"use client";

import { Pause } from "@phosphor-icons/react/dist/ssr/Pause";
import { Play } from "@phosphor-icons/react/dist/ssr/Play";
import { useEffect, useRef, useState, type ReactNode } from "react";

const PX_PER_SECOND = 40;

/**
 * A full-page screenshot in a browser-style frame (Addendum 03 section 6.4) that scrolls slowly to the bottom while it
 * is on screen. It waits while the visitor hovers, focuses or touches it, has a pause button, never moves with reduced
 * motion, and can always be scrolled by hand.
 */
export function ScrollingScreenshot({
  label,
  address,
  controls,
  children,
}: {
  label: string;
  address: string;
  /** Shown at the end of the title bar, such as the page buttons of ScreenshotPager. */
  controls?: ReactNode;
  children: ReactNode;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const hovering = useRef(false);
  const visible = useRef(true);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    const node = frame.current;
    if (!node || stopped || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer =
      typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver((entries) => (visible.current = entries[0].isIntersecting));
    observer?.observe(node);
    let last = performance.now();
    let position = node.scrollTop;
    let request = requestAnimationFrame(function step(now) {
      // The position is kept here because scrollTop drops fractions of a pixel.
      if (hovering.current || !visible.current) position = node.scrollTop;
      else {
        position = Math.min(position + (PX_PER_SECOND * (now - last)) / 1000, node.scrollHeight - node.clientHeight);
        node.scrollTop = position;
      }
      last = now;
      request = requestAnimationFrame(step);
    });
    return () => {
      cancelAnimationFrame(request);
      observer?.disconnect();
    };
  }, [stopped]);

  const pause = () => (hovering.current = true);
  const resume = () => (hovering.current = false);

  return (
    <div className="overflow-hidden rounded-media border border-rule bg-sunken">
      <div className="flex min-h-target flex-wrap items-center gap-s2 border-b border-navy-rule bg-navy px-s3 text-on-navy [&_:focus-visible]:outline-teal-on-navy">
        {[0, 1, 2].map((dot) => (
          <span key={dot} aria-hidden="true" className="size-s2 shrink-0 rounded-chip bg-navy-rule" />
        ))}
        <p className="ml-s2 min-w-0 flex-1 truncate py-s2 font-mono text-label text-on-navy-2">{address}</p>
        {controls}
        <button
          type="button"
          aria-pressed={stopped}
          onClick={() => setStopped((value) => !value)}
          className="inline-grid size-target shrink-0 place-items-center rounded-button text-on-navy-2 hover:text-on-navy motion-reduce:hidden"
        >
          {stopped ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          <span className="sr-only">Pause scrolling</span>
        </button>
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
