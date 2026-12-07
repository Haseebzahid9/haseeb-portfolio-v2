"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { List } from "@phosphor-icons/react/dist/ssr/List";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/public/Button";
import { cn } from "@/lib/cn";
import type { NavItem } from "@/lib/layout-content";
import { Logo } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";

const HIDE_AFTER = 64; // px scrolled before the header hides on small screens (UI_UX 8.1)
const SCROLLED_AT = 8; // px scrolled before the bottom rule appears

/** Between 768 and 1023 px these move into the "More" menu (Addendum 01 section 2). */
const inMore = (item: NavItem) => item.key === "experience" || item.key === "certificates";

// The current item is marked by colour and aria-current; the moving indicator draws the underline.
const linkClass = "inline-flex min-h-target items-center text-small text-ink-2 hover:text-ink aria-[current]:text-ink";

/** Home sections that have a navigation item. Sections without one (education, technologies) mark nothing. */
const sectionNav: Record<string, string> = {
  top: "home",
  projects: "projects",
  about: "about",
  experience: "experience",
  certificates: "certificates",
  contact: "contact",
};
const SECTION_IDS = ["top", "projects", "about", "education", "technologies", "experience", "certificates", "contact"];
/**
 * On the home page, the navigation key of the section in view (FR-111). Between sections the last value stays, so the
 * mark does not flicker. Off the home page it is null. Nothing animates here: the indicator reads the result.
 */
function useSectionInView(pathname: string) {
  const [active, setActive] = useState<string | null>("home");
  useEffect(() => {
    if (pathname !== "/") return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const id = SECTION_IDS.find((candidate) => visible.has(candidate));
        if (id) setActive(sectionNav[id] ?? "none");
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const id of SECTION_IDS) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [pathname]);
  return pathname === "/" ? active : null;
}

type Mark = { x: number; y: number; width: number };

/**
 * One underline that slides between the items of a nav (no hover movement; it follows the current page or section).
 * It moves with transform and fades with opacity only. Measured after layout and again when the nav or fonts resize.
 */
function useIndicator(nav: React.RefObject<HTMLElement | null>, key: string) {
  const [mark, setMark] = useState<Mark | null>(null);
  const [settled, setSettled] = useState(false);
  useLayoutEffect(() => {
    const root = nav.current;
    if (!root) return;
    const measure = () => {
      const target = root.querySelector<HTMLElement>("a[data-nav][aria-current]");
      if (!target || !target.offsetWidth) return setMark(null);
      setMark({ x: target.offsetLeft, y: target.offsetTop + target.offsetHeight - 2, width: target.offsetWidth });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [nav, key]);
  // The first placement jumps; later ones slide.
  useEffect(() => {
    if (mark && !settled) {
      const frame = requestAnimationFrame(() => setSettled(true));
      return () => cancelAnimationFrame(frame);
    }
  }, [mark, settled]);
  return { mark, settled };
}

function MoreMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="relative lg:hidden"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-target items-center gap-s1 text-small text-ink-2 hover:text-ink"
      >
        More
        <Icon icon={CaretDown} size="inline" />
      </button>
      <div
        hidden={!open}
        onClick={() => setOpen(false)}
        className="absolute top-full right-0 flex min-w-full flex-col gap-s4 border border-rule bg-surface p-s4 whitespace-nowrap [&[hidden]]:hidden"
      >
        {children}
      </div>
    </div>
  );
}

type HeaderProps = { name: string; items: NavItem[]; menuFooter: ReactNode };

/** Reads the current path to mark the active link. Rendered inside Suspense, so static shells can prerender. */
export function SiteHeader(props: HeaderProps) {
  return <SiteHeaderView {...props} pathname={usePathname()} />;
}

/** The header itself. With an empty pathname (the prerendered shell) no link is marked current. */
export function SiteHeaderView({ name, items, menuFooter, pathname }: HeaderProps & { pathname: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const section = useSectionInView(pathname);
  const navRef = useRef<HTMLElement>(null);

  // Sticky header: rule after 8 px; on small screens it hides on scroll down and returns on scroll up.
  // It never hides while focus is inside it, and stays visible with reduced motion.
  useEffect(() => {
    let last = window.scrollY;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > SCROLLED_AT);
      const focusInside = headerRef.current?.contains(document.activeElement) ?? false;
      if (reduced.matches || focusInside || y <= HIDE_AFTER) setHidden(false);
      else if (y > last) setHidden(true);
      else if (y < last) setHidden(false);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const openMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal(); // native modal: traps focus, closes on Escape, returns focus to the button (FR-012)
    document.body.style.overflow = "hidden";
  };
  const closeMenu = () => dialogRef.current?.close();
  // Growing the window past the mobile breakpoint leaves no menu behind.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 48rem)");
    const onChange = () => wide.matches && dialogRef.current?.close();
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);
  const onMenuClosed = () => {
    document.body.style.overflow = "";
  };

  // On the home page the section in view decides; elsewhere the route does.
  const current = (item: NavItem) => {
    if (pathname === "/") {
      if (item.key === "home") return section === "home" ? "page" : undefined;
      return section === item.key ? "location" : undefined;
    }
    if (item.href.startsWith("/#")) return undefined;
    return pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined;
  };
  const { mark, settled } = useIndicator(navRef, `${pathname}|${section}|${items.length}`);
  // The resume download is a file, and "/resume" is a page, so every item is an ordinary link.
  const link = (item: NavItem, className?: string, inline = true) => (
    <Link
      key={item.key}
      href={item.href}
      className={cn(linkClass, className)}
      aria-current={current(item)}
      {...(inline ? { "data-nav": "" } : {})}
    >
      {item.label}
    </Link>
  );

  const contact = items.find((item) => item.key === "contact");
  const others = items.filter((item) => item.key !== "contact");
  const more = others.filter(inMore);

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-40 transition-transform duration-(--dur-3) ease-out",
        scrolled ? "border-b border-rule bg-paper" : "border-b border-transparent bg-paper",
        hidden && "max-md:-translate-y-full",
      )}
    >
      <div className="container-page flex h-header items-center justify-between gap-s4 md:h-header-md">
        <Link href="/" aria-label={`${name}, home`}>
          <Logo variant="wordmark" name={name} size={28} />
        </Link>

        <nav ref={navRef} aria-label="Main" className="relative hidden items-center gap-s5 md:flex xl:gap-s6">
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-0 left-0 h-0.5 w-px origin-left bg-ink",
              settled && "transition-[transform,opacity] duration-(--dur-3) ease-out",
              mark ? "opacity-100" : "opacity-0",
            )}
            style={mark ? { transform: `translate(${mark.x}px, ${mark.y}px) scaleX(${mark.width})` } : undefined}
          />
          {others.map((item) => link(item, inMore(item) ? "max-lg:hidden" : undefined))}
          {more.length ? <MoreMenu>{more.map((item) => link(item, undefined, false))}</MoreMenu> : null}
          {contact ? (
            <Button variant="outline" href={contact.href} aria-current={current(contact)}>
              {contact.label}
            </Button>
          ) : null}
        </nav>

        <button
          type="button"
          onClick={openMenu}
          className="inline-flex min-h-target items-center gap-s2 rounded-control px-s2 text-small font-medium text-ink md:hidden"
        >
          <Icon icon={List} />
          Menu
        </button>
      </div>

      {/* Mobile menu: full-height sheet. Links close it; Escape closes it natively. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={onMenuClosed}
        className="display-headings fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overscroll-contain bg-paper p-0 text-ink backdrop:bg-transparent"
      >
        <div className="container-page flex min-h-full flex-col">
          <div className="flex h-header shrink-0 items-center justify-between">
            <Logo variant="wordmark" name={name} size={28} />
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex min-h-target items-center gap-s2 rounded-control px-s2 text-small font-medium"
            >
              <Icon icon={X} />
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="mt-s6 flex flex-col items-start gap-s2 border-t border-rule pt-s5">
            {others.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={closeMenu}
                aria-current={current(item)}
                className="inline-flex min-h-target items-center text-title text-ink aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8"
              >
                {item.label}
              </Link>
            ))}
            {contact ? (
              <Button href={contact.href} onClick={closeMenu} className="mt-s4">
                {contact.label}
              </Button>
            ) : null}
          </nav>
          <div className="mt-auto border-t border-rule pt-s5 pb-s6" onClick={closeMenu}>
            {menuFooter}
          </div>
        </div>
      </dialog>
    </header>
  );
}
