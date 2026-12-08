"use client";

import { ArrowClockwise } from "@phosphor-icons/react/dist/ssr/ArrowClockwise";
import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr/ArrowSquareOut";
import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { CaretUp } from "@phosphor-icons/react/dist/ssr/CaretUp";
import { CornersOut } from "@phosphor-icons/react/dist/ssr/CornersOut";
import { DotsThree } from "@phosphor-icons/react/dist/ssr/DotsThree";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Minus } from "@phosphor-icons/react/dist/ssr/Minus";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { Printer } from "@phosphor-icons/react/dist/ssr/Printer";
import { SidebarSimple } from "@phosphor-icons/react/dist/ssr/SidebarSimple";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/public/Button";
import { PdfPage } from "@/components/public/PdfPage";
import { Skeleton } from "@/components/ui/Skeleton";
import { track } from "@/lib/analytics/client";
import { cn } from "@/lib/cn";
import { clampZoom, CSS_UNITS, fitZoom, loadPdfjs, stepZoom, ZOOM_STEPS, type Zoom } from "@/lib/pdf-client";

type Size = { width: number; height: number };

const round = "inline-grid size-chip shrink-0 place-items-center rounded-chip text-on-navy hover:bg-navy-rule disabled:opacity-40 pointer-coarse:size-target";

function Tool({ label, onClick, disabled, pressed, className, children }: { label: string; onClick: () => void; disabled?: boolean; pressed?: boolean; className?: string; children: ReactNode }) {
  return (
    <button type="button" title={label} aria-label={label} aria-pressed={pressed} disabled={disabled} onClick={onClick} className={cn(round, pressed && "bg-navy-rule", className)}>
      {children}
    </button>
  );
}

/**
 * The CV in a centred viewer with a toolbar like a document viewer (owner decision 7, FR-116): pages, zoom, rotate,
 * thumbnails, download, open, print and full screen. Ctrl or Cmd with plus and minus, Ctrl with the wheel and a pinch
 * zoom while the pointer or focus is on the viewer. If the PDF cannot be drawn, the download stays.
 */
export function ResumeViewer({ url }: { url: string }) {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const inside = useRef(false);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState<Zoom>("width");
  const [space, setSpace] = useState<Size>({ width: 0, height: 0 });
  const [rotation, setRotation] = useState(0);
  const [thumbs, setThumbs] = useState(false);
  const [current, setCurrent] = useState(1);

  useEffect(() => {
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | null = null;
    (async () => {
      try {
        const pdfjs = await loadPdfjs();
        const loading = pdfjs.getDocument({ url });
        task = loading;
        const opened = await loading.promise;
        const pages = await Promise.all(
          Array.from({ length: opened.numPages }, async (_, i) => {
            const view = (await opened.getPage(i + 1)).getViewport({ scale: 1 });
            return { width: view.width, height: view.height };
          }),
        );
        if (cancelled) return;
        setSizes(pages);
        setDoc(opened);
        track({ name: "resume_view" });
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [url]);

  // The room available for a page, used by "Fit width" and "Fit page".
  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const measure = () => setSpace({ width: node.clientWidth - 32, height: node.clientHeight - 32 });
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [doc, thumbs]);

  const first = sizes[0];
  const turned = rotation % 180 !== 0;
  const page = first ? (turned ? { width: first.height, height: first.width } : first) : null;
  const factor = typeof zoom === "number" ? zoom : page && space.width > 0 ? fitZoom(zoom, page, space) : 1;
  const factorNow = useRef(factor);
  useEffect(() => {
    factorNow.current = factor;
  }, [factor]);

  /** Zoom about the middle of the view, so what you were reading stays put. */
  const zoomTo = useCallback((next: Zoom) => {
    const node = scroller.current;
    const middle = node && node.scrollHeight ? (node.scrollTop + node.clientHeight / 2) / node.scrollHeight : 0;
    setZoom(typeof next === "number" ? clampZoom(next) : next);
    if (node) {
      requestAnimationFrame(() => {
        node.scrollTop = middle * node.scrollHeight - node.clientHeight / 2;
        node.scrollLeft = (node.scrollWidth - node.clientWidth) / 2;
      });
    }
  }, []);

  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey)) return;
      if (!inside.current && !root.current?.contains(document.activeElement)) return;
      if (event.key === "+" || event.key === "=") zoomTo(stepZoom(factorNow.current, 1));
      else if (event.key === "-") zoomTo(stepZoom(factorNow.current, -1));
      else if (event.key === "0") zoomTo("width");
      else return;
      event.preventDefault();
    };
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoomTo(factorNow.current * Math.exp(-event.deltaY / 300));
    };
    let pinch: { distance: number; zoom: number } | null = null;
    const apart = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 2) return;
      event.preventDefault();
      pinch ??= { distance: apart(event.touches), zoom: factorNow.current };
      zoomTo(pinch.zoom * (apart(event.touches) / pinch.distance));
    };
    const onTouchEnd = () => (pinch = null);
    window.addEventListener("keydown", onKey);
    node.addEventListener("wheel", onWheel, { passive: false });
    node.addEventListener("touchmove", onTouchMove, { passive: false });
    node.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("keydown", onKey);
      node.removeEventListener("wheel", onWheel);
      node.removeEventListener("touchmove", onTouchMove);
      node.removeEventListener("touchend", onTouchEnd);
    };
  }, [zoomTo]);

  const pageNode = (number: number) => scroller.current?.querySelector<HTMLElement>(`[data-page="${number}"]`);
  const goTo = (number: number) => {
    const node = pageNode(number);
    if (!node || !scroller.current) return;
    scroller.current.scrollTop += node.getBoundingClientRect().top - scroller.current.getBoundingClientRect().top - 16;
    setCurrent(number);
  };
  const onScroll = () => {
    const box = scroller.current?.getBoundingClientRect();
    if (!box) return;
    const middle = box.top + box.height / 2;
    for (let number = sizes.length; number >= 1; number--) {
      const node = pageNode(number);
      if (node && node.getBoundingClientRect().top <= middle) return setCurrent(number);
    }
  };

  const rotate = () => setRotation((value) => (value + 90) % 360);
  const print = () => window.print();
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void root.current?.requestFullscreen?.();
  };
  const link = (label: string, href: string, icon: ReactNode, newTab = false) => (
    <a href={href} title={label} aria-label={label} className={round} {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {icon}
    </a>
  );

  if (failed) {
    return (
      <div role="alert" className="mx-auto flex max-w-reading flex-col items-center gap-s4 text-center">
        <p className="text-body">The resume could not be displayed here.</p>
        <Button href="/resume/download">Download PDF</Button>
      </div>
    );
  }

  return (
    <div
      ref={root}
      onPointerEnter={() => (inside.current = true)}
      onPointerLeave={() => (inside.current = false)}
      className="mx-auto flex w-full max-w-viewer flex-col overflow-hidden rounded-card border border-rule bg-sunken shadow-card"
    >
      <div role="toolbar" aria-label="Resume viewer" className="flex flex-wrap items-center justify-center gap-s1 bg-navy px-s2 py-s2 text-on-navy [&_:focus-visible]:outline-teal-on-navy">
        <Tool label="Show page thumbnails" pressed={thumbs} onClick={() => setThumbs((v) => !v)} className="max-md:hidden">
          <SidebarSimple size={18} />
        </Tool>
        <Tool label="Previous page" disabled={current <= 1} onClick={() => goTo(current - 1)}>
          <CaretUp size={18} />
        </Tool>
        <p className="tabular min-w-0 px-s1 text-label whitespace-nowrap" aria-live="polite">
          {current} of {sizes.length || 1}
        </p>
        <Tool label="Next page" disabled={current >= sizes.length} onClick={() => goTo(current + 1)}>
          <CaretDown size={18} />
        </Tool>
        <span aria-hidden="true" className="mx-s2 h-s5 w-px bg-navy-rule max-sm:mx-0" />
        <Tool label="Zoom out" disabled={factor <= 0.5} onClick={() => zoomTo(stepZoom(factor, -1))}>
          <Minus size={18} />
        </Tool>
        <label>
          <span className="sr-only">Zoom level</span>
          <select
            value={String(zoom)}
            onChange={(event) => {
              const value = event.target.value;
              zoomTo(value === "width" || value === "page" ? value : Number(value));
            }}
            className="min-h-chip rounded-button border border-navy-rule bg-navy px-s2 text-label text-on-navy pointer-coarse:min-h-target"
          >
            <option value="width">Fit width</option>
            <option value="page">Fit page</option>
            {typeof zoom === "number" && !ZOOM_STEPS.includes(zoom as (typeof ZOOM_STEPS)[number]) ? <option value={String(zoom)}>{Math.round(zoom * 100)}%</option> : null}
            {ZOOM_STEPS.map((step) => (
              <option key={step} value={String(step)}>
                {step * 100}%
              </option>
            ))}
          </select>
        </label>
        <Tool label="Zoom in" disabled={factor >= 2} onClick={() => zoomTo(stepZoom(factor, 1))}>
          <Plus size={18} />
        </Tool>
        <span aria-hidden="true" className="mx-s2 h-s5 w-px bg-navy-rule max-md:hidden" />
        <div className="flex gap-s1 max-md:hidden">
          <Tool label="Rotate" onClick={rotate}>
            <ArrowClockwise size={18} />
          </Tool>
          {link("Download PDF", "/resume/download", <DownloadSimple size={18} />)}
          {link("Open in new tab", url, <ArrowSquareOut size={18} />, true)}
          <Tool label="Print" onClick={print}>
            <Printer size={18} />
          </Tool>
          <Tool label="Full screen" onClick={fullscreen}>
            <CornersOut size={18} />
          </Tool>
        </div>
        {/* On small screens the less used actions sit behind one button. */}
        <details className="relative md:hidden">
          <summary aria-label="More actions" className={cn(round, "list-none [&::-webkit-details-marker]:hidden")}>
            <DotsThree size={18} />
          </summary>
          <div className="absolute right-0 z-10 flex gap-s1 rounded-card border border-navy-rule bg-navy p-s2">
            <Tool label="Rotate" onClick={rotate}>
              <ArrowClockwise size={18} />
            </Tool>
            {link("Download PDF", "/resume/download", <DownloadSimple size={18} />)}
            {link("Open in new tab", url, <ArrowSquareOut size={18} />, true)}
            <Tool label="Print" onClick={print}>
              <Printer size={18} />
            </Tool>
          </div>
        </details>
      </div>

      <div className="flex min-h-0">
        {thumbs && doc ? (
          <ul aria-label="Pages" className="flex w-32 shrink-0 flex-col items-center gap-s3 overflow-y-auto border-r border-rule bg-surface p-s3 max-md:hidden">
            {sizes.map((size, i) => (
              <li key={i}>
                <button type="button" aria-current={current === i + 1 ? "page" : undefined} onClick={() => goTo(i + 1)} className="block rounded-media border-2 border-transparent aria-[current]:border-accent">
                  <PdfPage doc={doc} number={i + 1} scale={80 / size.width} rotation={0} size={size} text={false} />
                  <span className="text-label text-ink-3">Page {i + 1}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        <div ref={scroller} onScroll={onScroll} tabIndex={0} role="region" aria-label="Resume pages" className="h-[75dvh] min-w-0 flex-1 touch-pan-x touch-pan-y overflow-auto">
          {doc ? (
            <div className="resume-pages mx-auto flex w-max min-w-full flex-col items-center gap-s4 p-s4">
              {sizes.map((size, i) => (
                <PdfPage key={i} doc={doc} number={i + 1} scale={factor * CSS_UNITS} rotation={rotation} size={size} />
              ))}
            </div>
          ) : (
            <div role="status" aria-label="Loading resume" className="p-s4">
              <Skeleton className="mx-auto aspect-[1/1.414] h-[70dvh]" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
