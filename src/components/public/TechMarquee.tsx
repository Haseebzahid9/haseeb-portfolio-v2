"use client";

import { Pause } from "@phosphor-icons/react/dist/ssr/Pause";
import { Play } from "@phosphor-icons/react/dist/ssr/Play";
import { useState } from "react";
import { TechMark } from "@/components/ui/TechLogo";
import { cn } from "@/lib/cn";

/**
 * A slow strip of technology logos with names (Addendum 03 section 2). It pauses on hover, on focus and with its own
 * button, because it moves for longer than five seconds. With reduced motion it is a plain wrapped list.
 */
export function TechMarquee({ names }: { names: string[] }) {
  const [paused, setPaused] = useState(false);
  if (!names.length) return null;
  const list = (copy: boolean) => (
    <ul aria-hidden={copy || undefined} className={cn("flex shrink-0 items-center gap-s7 pr-s7 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-s5 motion-reduce:pr-0", copy && "motion-reduce:hidden")}>
      {names.map((name) => (
        <li key={name} className="flex items-center gap-s2 text-small whitespace-nowrap text-ink-2">
          <TechMark name={name} size={24} />
          {name}
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label="Technologies I use" className="border-y border-rule bg-surface">
      <div className="container-page flex items-center gap-s4 py-s4">
        <div className="marquee min-w-0 flex-1 overflow-hidden">
          <div className={cn("marquee-track flex w-max motion-reduce:w-full", paused && "marquee-paused")}>
            {list(false)}
            {list(true)}
          </div>
        </div>
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
          className="inline-grid size-target shrink-0 place-items-center rounded-chip border border-control text-ink-2 hover:border-ink hover:text-ink motion-reduce:hidden"
        >
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          <span className="sr-only">Pause the logo strip</span>
        </button>
      </div>
    </section>
  );
}
