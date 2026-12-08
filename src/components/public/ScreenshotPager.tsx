"use client";

import { CaretLeft } from "@phosphor-icons/react/dist/ssr/CaretLeft";
import { CaretRight } from "@phosphor-icons/react/dist/ssr/CaretRight";
import { useState, type ReactNode } from "react";
import { ScrollingScreenshot } from "@/components/public/ScrollingScreenshot";
import { Icon } from "@/components/ui/Icon";

export type ScreenshotPage = { id: string; caption: string; image: ReactNode };

const step =
  "inline-flex min-h-target min-w-target items-center justify-center rounded-button text-on-navy-2 hover:text-on-navy disabled:opacity-50";

/**
 * Full-page screenshots of a project, one page at a time, in the scrolling browser frame (owner request, 7 Dec 2026).
 * Previous and next step through the pages; each page scrolls down slowly from the top. One page shows no buttons.
 */
export function ScreenshotPager({ title, address, pages }: { title: string; address: string; pages: ScreenshotPage[] }) {
  const [index, setIndex] = useState(0);
  const page = pages[index];
  if (!page) return null;
  const many = pages.length > 1;
  const controls = many ? (
    <div className="flex shrink-0 items-center gap-s1">
      <button type="button" className={step} disabled={index === 0} onClick={() => setIndex(index - 1)}>
        <Icon icon={CaretLeft} />
        <span className="sr-only">Previous page</span>
      </button>
      <p className="tabular text-small text-on-navy-2" aria-live="polite">
        <span className="sr-only">Showing </span>
        {index + 1} of {pages.length}
      </p>
      <button type="button" className={step} disabled={index === pages.length - 1} onClick={() => setIndex(index + 1)}>
        <Icon icon={CaretRight} />
        <span className="sr-only">Next page</span>
      </button>
    </div>
  ) : null;
  return (
    <ScrollingScreenshot key={page.id} label={`${title}, ${page.caption.toLowerCase()}`} address={address} controls={controls}>
      {page.image}
    </ScrollingScreenshot>
  );
}
