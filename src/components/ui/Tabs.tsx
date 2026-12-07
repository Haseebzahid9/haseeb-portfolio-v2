"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export type TabItem = { key: string; label: string; content: ReactNode };

/**
 * Tabs with the WAI-ARIA pattern: one tab stop, arrow keys move between tabs, Home and End jump, the panel
 * cross-fades. The active tab is marked by a bottom rule, not by movement.
 */
export function Tabs({ items, label, className }: { items: TabItem[]; label: string; className?: string }) {
  const base = useId();
  const [active, setActive] = useState(items[0]?.key);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const move = (event: KeyboardEvent, index: number) => {
    const last = items.length - 1;
    const next =
      event.key === "ArrowRight" ? (index === last ? 0 : index + 1)
      : event.key === "ArrowLeft" ? (index === 0 ? last : index - 1)
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    const target = items[next];
    setActive(target.key);
    refs.current[target.key]?.focus();
  };

  const current = items.find((item) => item.key === active) ?? items[0];
  if (!current) return null;
  return (
    <div className={className}>
      <div role="tablist" aria-label={label} className="flex gap-s5 overflow-x-auto border-b border-rule">
        {items.map((item, index) => {
          const selected = item.key === current.key;
          return (
            <button
              key={item.key}
              ref={(node) => {
                refs.current[item.key] = node;
              }}
              role="tab"
              type="button"
              id={`${base}-tab-${item.key}`}
              aria-selected={selected}
              aria-controls={`${base}-panel-${item.key}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(item.key)}
              onKeyDown={(event) => move(event, index)}
              className={cn(
                "-mb-px min-h-target shrink-0 border-b-2 text-small whitespace-nowrap transition-colors duration-(--dur-1)",
                selected ? "border-accent font-medium text-ink" : "border-transparent text-ink-2 hover:text-ink",
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {/* Remounted per tab, so each panel fades in once (opacity only; off with reduced motion). */}
      <div key={current.key} className="tab-panel pt-s5">
        <div role="tabpanel" id={`${base}-panel-${current.key}`} aria-labelledby={`${base}-tab-${current.key}`} tabIndex={0}>
          {current.content}
        </div>
      </div>
    </div>
  );
}
