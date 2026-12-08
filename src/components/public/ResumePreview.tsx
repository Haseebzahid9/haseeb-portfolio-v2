"use client";

import { FileText } from "@phosphor-icons/react/dist/ssr/FileText";
import { useEffect, useRef } from "react";
import { loadPdfjs } from "@/lib/pdf-client";

/**
 * The first page of the current CV for the home page card (owner decision 7). Nothing is fetched until the card is
 * on screen; if it cannot be drawn, the document icon stays. Decorative: the card's buttons lead to the CV.
 */
export function ResumePreview() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = host.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    let cancelled = false;
    const observer = new IntersectionObserver(async (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      try {
        const pdfjs = await loadPdfjs();
        const doc = await pdfjs.getDocument({ url: "/resume/download" }).promise;
        const page = await doc.getPage(1);
        const viewport = page.getViewport({ scale: 600 / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.className = "size-full object-cover object-top";
        await page.render({ canvas, viewport }).promise;
        if (!cancelled) node.replaceChildren(canvas);
      } catch {
        // The icon stays.
      }
    });
    observer.observe(node);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={host} aria-hidden="true" className="grid aspect-[3/4] place-items-center bg-surface text-accent-strong">
      <FileText size={64} />
    </div>
  );
}
