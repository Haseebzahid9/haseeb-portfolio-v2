"use client";

import { useSyncExternalStore } from "react";

/** Development aid (UI_UX 6.3): add ?grid=1 to see the 12 columns. Rendered only outside production. */
export function GridOverlay() {
  const on = useSyncExternalStore(
    () => () => {},
    () => new URLSearchParams(window.location.search).get("grid") === "1",
    () => false,
  );
  if (!on) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      <div className="container-page grid h-full grid-cols-4 gap-s4 md:grid-cols-8 md:gap-s5 lg:grid-cols-12">
        {Array.from({ length: 12 }, (_, i) => (
          <div
            key={i}
            className={`bg-accent/10 ${i >= 4 ? "hidden md:block" : ""} ${i >= 8 ? "md:hidden lg:block" : ""}`}
          />
        ))}
      </div>
    </div>
  );
}
