"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A pill button that reveals the rest of the certificates, so the section opens on one row of two. */
export function CertificateMore({ count, children }: { count: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const region = useId();
  return (
    <div className="mt-s5 flex flex-col gap-s5">
      {open ? (
        <div id={region}>
          {children}
        </div>
      ) : null}
      <div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={open ? region : undefined}
          onClick={() => setOpen((v) => !v)}
          className={cn(
            "min-h-target-fine rounded-chip border px-s4 text-label transition-colors pointer-coarse:min-h-target",
            "border-accent text-accent-strong hover:bg-accent-wash active:scale-[0.97]",
          )}
        >
          {open ? "Show fewer certificates" : `Show ${count} more certificates`}
        </button>
      </div>
    </div>
  );
}
