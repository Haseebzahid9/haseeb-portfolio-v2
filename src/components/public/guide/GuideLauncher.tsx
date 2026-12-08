"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { LauncherMark } from "@/components/brand/LauncherMark";
import { track } from "@/lib/analytics/client";

// The panel's code is fetched the first time the guide is opened, not with the page.
const GuidePanel = dynamic(() => import("./GuidePanel").then((m) => m.GuidePanel), { ssr: false });

/** The round button, bottom right, that opens the portfolio guide (Addendum 02 section 6). */
export function GuideLauncher({ questions }: { questions: string[] }) {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <>
      {/* The panel stays mounted once loaded, so closing it keeps the conversation. */}
      {loaded ? (
        <GuidePanel
          open={open}
          questions={questions}
          onClose={(restoreFocus) => {
            setOpen(false);
            if (restoreFocus) requestAnimationFrame(() => button.current?.focus());
          }}
        />
      ) : null}
      <div className={`fixed right-s4 bottom-s4 z-40 flex items-center gap-s2 ${open ? "invisible" : ""}`}>
        <button
          ref={button}
          type="button"
          aria-label="Ask about my work"
          aria-haspopup="dialog"
          onClick={() => {
            setLoaded(true);
            setOpen(true);
            track({ name: "assistant_open" });
          }}
          className="peer order-2 inline-flex rounded-full" // vibe-ignore: the guide launcher is one of the two round shapes
        >
          <LauncherMark />
        </button>
        <span
          aria-hidden="true"
          className="pointer-events-none order-1 rounded-chip border border-rule bg-surface shadow-card px-s3 py-s2 text-label text-ink opacity-0 peer-hover:opacity-100 peer-focus-visible:opacity-100"
        >
          Ask about my work
        </span>
      </div>
    </>
  );
}
