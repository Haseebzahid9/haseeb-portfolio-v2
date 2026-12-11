"use client";

import { X } from "@phosphor-icons/react/dist/ssr/X";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { ease } from "@/components/motion/timing";
import { Icon } from "@/components/ui/Icon";
import { scrollPercent, track } from "@/lib/analytics/client";

const OPEN_MS = 420;
const SWIPE_PX = 80;

const CloseContext = createContext<() => void>(() => {});

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The router keeps a slot's last content when a link leads somewhere the slot does not match (a link to /contact from
 * inside the sheet), so the sheet only exists on a project address. A catch-all slot would also capture the private owner area.
 */
export function ProjectSheet({ children }: { children: ReactNode }) {
  return usePathname().startsWith("/projects/") ? <SheetDialog>{children}</SheetDialog> : null;
}

/**
 * The project sheet: a full-height modal that rises from the plate or row that opened it and sinks back on close
 * (Addendum 02 section 5.4). The native dialog traps focus. Closing goes back in history, so Back works the same way.
 */
function SheetDialog({ children }: { children: ReactNode }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const offset = useRef(0);
  const closing = useRef(false);
  const pathname = usePathname();

  // Open and close per project; previous and next inside the sheet close one project and open the next.
  useEffect(() => {
    const node = dialog.current;
    const project = pathname.split("/")[2];
    if (!node || !project) return;
    const opened = Date.now();
    let deepest = 0;
    const onScroll = () => {
      deepest = Math.max(deepest, scrollPercent(node));
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    track({ name: "project_sheet_open", project });
    return () => {
      node.removeEventListener("scroll", onScroll);
      track({ name: "project_sheet_close", path: pathname, project, durationMs: Date.now() - opened, scrollPct: deepest });
    };
  }, [pathname]);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const origin = opener?.closest("[data-sheet-origin]")?.getBoundingClientRect().top;
    offset.current = Math.min(Math.max(origin ?? window.innerHeight, 0), window.innerHeight * 0.85);
    closing.current = false;
    node.showModal();
    document.documentElement.style.overflow = "hidden";
    if (!reducedMotion()) {
      node.animate(
        [
          { transform: `translateY(${offset.current}px)`, opacity: 0.4 },
          { transform: "none", opacity: 1 },
        ],
        { duration: OPEN_MS, easing: `cubic-bezier(${ease.drawer.join(",")})` },
      );
    }
    return () => {
      node.getAnimations().forEach((animation) => animation.cancel());
      node.close();
      document.documentElement.style.overflow = "";
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  const close = () => {
    const node = dialog.current;
    if (!node || closing.current) return;
    closing.current = true;
    if (reducedMotion()) return router.back();
    node
      .animate([{ transform: "none", opacity: 1 }, { transform: `translateY(${offset.current}px)`, opacity: 0 }], {
        duration: OPEN_MS,
        easing: `cubic-bezier(${ease.inOut.join(",")})`,
        fill: "forwards",
      })
      .finished.then(() => router.back())
      .catch(() => {});
  };

  return (
    <CloseContext.Provider value={close}>
      <dialog
        ref={dialog}
        aria-label="Project"
        tabIndex={-1}
        onKeyDown={(event) => {
          // An enlarged gallery image is its own dialog inside this one; Escape closes only that.
          if (event.key !== "Escape" || (event.target as Element).closest("dialog") !== dialog.current) return;
          event.preventDefault();
          close();
        }}
        onCancel={(event) => {
          if (event.target !== dialog.current) return;
          event.preventDefault();
          close();
        }}
        className="display-headings m-0 mt-auto h-dvh max-h-dvh w-full max-w-full overflow-y-auto overscroll-contain rounded-t-card border-t border-rule bg-paper p-0 text-ink backdrop:bg-navy/60"
      >
        {children}
      </dialog>
    </CloseContext.Provider>
  );
}

/**
 * The sticky bar: title, reading progress, a link to the full page and Close. On touch screens, swiping the bar down
 * closes the sheet.
 */
export function SheetBar({ title, href }: { title?: string; href?: string }) {
  const close = useContext(CloseContext);
  const bar = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLDivElement>(null);
  const swipeFrom = useRef<number | null>(null);

  useEffect(() => {
    const scroller = bar.current?.closest("dialog");
    if (!scroller) return;
    scroller.scrollTop = 0;
    // Previous and next hide the link that had focus (the router keeps the old project hidden), so take focus back.
    const active = document.activeElement;
    if (!active || !scroller.contains(active) || !active.getClientRects().length) scroller.focus({ preventScroll: true });
    const update = () => {
      const range = scroller.scrollHeight - scroller.clientHeight;
      if (progress.current) progress.current.style.transform = `scaleX(${range > 0 ? scroller.scrollTop / range : 0})`;
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => scroller.removeEventListener("scroll", update);
  }, [href]);

  const swipeEnd = (event: PointerEvent) => {
    if (swipeFrom.current !== null && event.clientY - swipeFrom.current > SWIPE_PX) close();
    swipeFrom.current = null;
  };

  return (
    <div
      ref={bar}
      className="sticky top-0 z-10 border-b border-rule bg-paper max-md:touch-none"
      onPointerDown={(event) => {
        if (event.pointerType === "touch") swipeFrom.current = event.clientY;
      }}
      onPointerUp={swipeEnd}
    >
      <div className="container-page flex min-h-header items-center gap-s4">
        <p className="min-w-0 flex-1 truncate text-small font-semibold">{title}</p>
        {/* A plain anchor loads the address afresh, which skips the sheet and shows the page. */}
        {href ? (
          <a href={href} className="text-link shrink-0 text-small">
            Open full page
          </a>
        ) : null}
        <button
          type="button"
          onClick={close}
          className="inline-flex min-h-target min-w-target items-center justify-center text-ink-2 hover:text-ink"
        >
          <Icon icon={X} />
          <span className="sr-only">Close</span>
        </button>
      </div>
      <div ref={progress} aria-hidden="true" className="h-px origin-left scale-x-0 bg-accent" />
    </div>
  );
}
