"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { flush, isTrackingAllowed, scrollPercent, track } from "@/lib/analytics/client";

/** A soft navigation to a project address opens the project sheet over the page, so it is not a page view. */
const isSheetPath = (path: string) => /^\/projects\/[^/]+$/.test(path);

type Page = { path: string; started: number; maxScroll: number; seen: Set<string> };

/** Records each section of the page once, when it reaches the middle band of the screen (tall sections count too). */
function watchSections(current: Page): IntersectionObserver | null {
  if (!isTrackingAllowed() || typeof IntersectionObserver === "undefined") return null;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const id = (entry.target as HTMLElement).id;
        if (!entry.isIntersecting || current.seen.has(id)) continue;
        current.seen.add(id);
        observer.unobserve(entry.target);
        track({ name: "section_view", path: current.path, section: id.slice(0, 120) });
      }
    },
    { rootMargin: "-40% 0px -40% 0px" },
  );
  document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));
  return observer;
}

function leave(current: Page) {
  track({ name: "page_leave", path: current.path, durationMs: Date.now() - current.started, scrollPct: current.maxScroll });
}

/**
 * Page views, time on page, scroll depth, sections seen and clicks on outbound and CV links (Addendum 02 section 7).
 * Renders nothing. The project sheet records its own open and close.
 */
export function Analytics() {
  const pathname = usePathname();
  const page = useRef<Page | null>(null);
  const sections = useRef<IntersectionObserver | null>(null);

  // Page view and the leave event of the page before it. Opening a sheet keeps the page underneath.
  useEffect(() => {
    const current = page.current;
    if (!current || (current.path !== pathname && !isSheetPath(pathname))) {
      if (current) leave(current);
      page.current = { path: pathname, started: Date.now(), maxScroll: scrollPercent(), seen: new Set() };
      track({ name: "page_view", path: pathname, project: isSheetPath(pathname) ? pathname.split("/")[2] : undefined });
      sections.current?.disconnect();
      sections.current = null;
    }
    sections.current ??= watchSections(page.current!);
  }, [pathname]);

  useEffect(
    () => () => {
      sections.current?.disconnect();
      sections.current = null;
    },
    [],
  );

  // Scroll depth, outbound and CV clicks, and sending before the page is hidden.
  useEffect(() => {
    const onScroll = () => {
      if (page.current) page.current.maxScroll = Math.max(page.current.maxScroll, scrollPercent());
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      if (link.protocol === "mailto:") return track({ name: "outbound_click", target: "email" });
      if (link.origin === window.location.origin) {
        if (link.pathname.startsWith("/resume/download")) track({ name: "resume_download" });
        return;
      }
      if (link.protocol === "https:" || link.protocol === "http:") {
        track({ name: "outbound_click", target: link.hostname.replace(/^www\./, "").slice(0, 120) });
      }
    };
    // Sent once per hidden period: switching tabs, closing the tab or loading another page.
    let hidden = false;
    const onHide = (event: Event) => {
      if (event.type === "visibilitychange" && document.visibilityState !== "hidden") {
        hidden = false;
        return;
      }
      if (hidden) return;
      hidden = true;
      const current = page.current;
      if (current) {
        leave(current);
        // Coming back to the tab starts the clock again, so time away is not counted.
        current.started = Date.now();
      }
      flush();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, { capture: true });
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", onHide);
    return () => {
      window.removeEventListener("pagehide", onHide);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  return null;
}
