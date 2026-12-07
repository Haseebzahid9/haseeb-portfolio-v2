"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/public/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { track } from "@/lib/analytics/client";

/**
 * Draws every page of the CV with pdf.js, with a text layer for screen readers (FR-116). The PDF arrives through
 * a signed URL fetched at request time. If anything fails, the Download button stays usable.
 */
export function ResumeViewer({ url }: { url: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let cancelled = false;
    const container = host.current;
    (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
        const doc = await pdfjs.getDocument({ url }).promise;
        if (!container || cancelled) return;
        container.replaceChildren();
        const width = Math.min(container.clientWidth || 800, 900);
        const ratio = window.devicePixelRatio || 1;
        for (let number = 1; number <= doc.numPages; number++) {
          const page = await doc.getPage(number);
          if (cancelled) return;
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: width / base.width });
          const wrapper = document.createElement("div");
          // The text layer keeps the size it was drawn at, so it is clipped to the page.
          wrapper.className = "relative overflow-hidden bg-surface border border-rule";
          // Fluid, so a page shrinks with the window (a rotated phone) instead of widening it.
          wrapper.style.width = "100%";
          wrapper.style.maxWidth = `${viewport.width}px`;
          wrapper.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width * ratio);
          canvas.height = Math.floor(viewport.height * ratio);
          canvas.style.width = "100%";
          canvas.style.height = "100%";
          canvas.setAttribute("role", "img");
          canvas.setAttribute("aria-label", `Resume page ${number}`);
          wrapper.appendChild(canvas);
          container.appendChild(wrapper);
          const context = canvas.getContext("2d");
          if (!context) continue;
          await page.render({
            canvas,
            canvasContext: context,
            viewport,
            transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
          }).promise;
          // Text layer: invisible text that assistive technology and find-in-page can reach.
          const textLayer = document.createElement("div");
          textLayer.className = "textLayer";
          textLayer.style.cssText = `position:absolute;inset:0;overflow:hidden;opacity:0.01;line-height:1;--total-scale-factor:${viewport.scale};--scale-round-x:1px;--scale-round-y:1px;`;
          wrapper.appendChild(textLayer);
          await new pdfjs.TextLayer({
            textContentSource: page.streamTextContent(),
            container: textLayer,
            viewport,
          }).render();
          if (number === 1) {
            setState("ready");
            track({ name: "resume_view" });
          }
        }
        setState("ready");
      } catch {
        if (!cancelled) setState("failed");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    // The placeholder and the pages share one grid cell, so nothing moves when the placeholder goes.
    <div className="grid grid-cols-1 items-start">
      {state === "loading" ? (
        <div role="status" aria-label="Loading resume" className="col-start-1 row-start-1">
          <Skeleton className="aspect-[1/1.414] w-full max-w-reading" />
        </div>
      ) : null}
      {state === "failed" ? (
        <div role="alert" className="col-start-1 row-start-1 flex max-w-reading flex-col items-start gap-s4">
          <p className="text-body">The resume could not be displayed here.</p>
          <Button href="/resume/download">Download PDF</Button>
        </div>
      ) : null}
      <div ref={host} className="col-start-1 row-start-1 flex min-w-0 flex-col gap-s5" />
    </div>
  );
}
