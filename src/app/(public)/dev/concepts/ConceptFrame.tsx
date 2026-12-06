"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

export type DisplayOption = { key: string; name: string };

/**
 * Lets the reviewer set the display font used by the hero and plate concepts. It only changes one CSS variable on
 * the wrapper, so the server-rendered concepts below it stay server components.
 */
export function ConceptFrame({ options, children }: { options: DisplayOption[]; children: ReactNode }) {
  const [key, setKey] = useState(options[0].key);
  return (
    <div style={{ "--display": `var(--font-cand-${key})` } as CSSProperties}>
      <fieldset className="container-page border-t border-rule py-s5">
        <legend className="text-label text-ink-3">Display font used in the heroes and plates</legend>
        <div className="mt-s2 flex flex-wrap gap-s2">
          {options.map((option) => (
            <label
              key={option.key}
              className="inline-flex min-h-target cursor-pointer items-center gap-s2 rounded-control border border-control px-s3 text-small has-[:checked]:border-ink has-[:checked]:bg-surface has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent"
            >
              <input type="radio" name="display-font" className="size-s4 accent-accent" checked={key === option.key} onChange={() => setKey(option.key)} />
              {option.name}
            </label>
          ))}
        </div>
      </fieldset>
      {children}
    </div>
  );
}
