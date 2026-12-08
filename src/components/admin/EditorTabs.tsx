"use client";

import { motion, useReducedMotion } from "motion/react";
import { ease, motionV4 } from "@/components/motion/timing";
import { cn } from "@/lib/cn";

const tabs = ["Details", "Sections", "Media", "Technologies", "SEO", "Delete"] as const;
export type Tab = (typeof tabs)[number];

/** The parts of the project editor. Each stays mounted, so unsaved typing survives switching. */
export function EditorTabs({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  const reduce = useReducedMotion();
  return (
    <div role="group" aria-label="Editor parts" className="flex flex-wrap gap-s1 border-b border-rule">
      {tabs.map((tab) => (
        <button
          key={tab}
          type="button"
          aria-pressed={tab === active}
          onClick={() => onChange(tab)}
          className={cn("relative min-h-target px-s4 text-small transition-colors", tab === active ? "font-semibold text-accent-strong" : "text-ink-2 hover:text-ink")}
        >
          {tab}
          {tab === active ? <motion.span aria-hidden="true" layoutId="editor-tab" className="absolute inset-x-0 -bottom-px h-0.5 bg-accent" transition={{ duration: reduce ? 0 : motionV4.glide, ease: ease.inOut }} /> : null}
        </button>
      ))}
    </div>
  );
}
