"use client";

import type { PDFDocumentProxy } from "pdfjs-dist";
import { useEffect, useRef, useState } from "react";
import { loadPdfjs } from "@/lib/pdf-client";

/**
 * One page of a PDF, drawn when it comes near the screen, with an invisible text layer so the words can be selected,
 * searched and read aloud. It keeps its size before drawing, so nothing jumps.
 */
export function PdfPage({
  doc,
  number,
  scale,
  rotation,
  size,
  text = true,
}: {
  doc: PDFDocumentProxy;
  number: number;
  /** CSS pixels per point. */
  scale: number;
  rotation: number;
  /** Unrotated page size in points. */
  size: { width: number; height: number };
  text?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  // Without an observer every page is drawn at once. Pages only render in the browser, after the PDF has opened.
  const [near, setNear] = useState(() => typeof IntersectionObserver === "undefined");
  const turned = rotation % 180 !== 0;
  const width = (turned ? size.height : size.width) * scale;
  const height = (turned ? size.width : size.height) * scale;

  useEffect(() => {
    const node = host.current;
    if (!node || near) return;
    const observer = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setNear(true), { rootMargin: "50%" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);

  useEffect(() => {
    const node = host.current;
    if (!node || !near) return;
    let cancelled = false;
    let task: { cancel: () => void } | null = null;
    (async () => {
      const [pdfjs, page] = await Promise.all([loadPdfjs(), doc.getPage(number)]);
      if (cancelled) return;
      const viewport = page.getViewport({ scale, rotation: (page.rotate + rotation) % 360 });
      // At least twice the CSS size, so the page stays sharp when printed.
      const ratio = Math.max(2, window.devicePixelRatio || 1);
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width * ratio);
      canvas.height = Math.floor(viewport.height * ratio);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `Resume page ${number}`);
      const render = page.render({ canvas, viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
      task = render;
      await render.promise;
      if (cancelled) return;
      node.replaceChildren(canvas);
      if (!text) return;
      const layer = document.createElement("div");
      layer.className = "textLayer";
      layer.style.cssText = `position:absolute;inset:0;overflow:hidden;line-height:1;--total-scale-factor:${viewport.scale};--scale-round-x:1px;--scale-round-y:1px;`;
      node.appendChild(layer);
      await new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: layer, viewport }).render();
    })().catch(() => {
      // A cancelled render rejects; a real failure is reported by the viewer when the document will not open.
    });
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, number, scale, rotation, near, text]);

  return <div ref={host} data-page={number} className="relative shrink-0 overflow-hidden border border-rule bg-surface" style={{ width, height }} />;
}
