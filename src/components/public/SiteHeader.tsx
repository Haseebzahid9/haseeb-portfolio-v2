"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/public/Button";
import { cn } from "@/lib/cn";
import type { NavItem } from "@/lib/layout-content";

const HIDE_AFTER = 64; // px scrolled before the header hides on small screens (UI_UX 8.1)
const SCROLLED_AT = 8; // px scrolled before the bottom rule appears

/** Between 768 and 1023 px these move into the "More" menu (Addendum 01 section 2). */
const inMore = (item: NavItem) => item.key === "experience" || item.key === "certificates";

const linkClass =
  "text-small text-ink-2 hover:text-ink aria-[current]:text-ink aria-[current]:underline " +
  "aria-[current]:decoration-2 aria-[current]:underline-offset-8";

/** On the home page, the id of the section currently in view, marked without animation (FR-111). */
function useSectionInView(pathname: string, ids: string) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (pathname !== "/") return;
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        setActive(ids.split(",").find((id) => visible.has(id)) ?? null);
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    for (const id of ids.split(",")) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [pathname, ids]);
  return pathname === "/" ? active : null;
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
        <ChevronDown aria-hidden="true" size={16} strokeWidth={1.5} />
      </button>
      <div
        hidden={!open}
        onClick={() => setOpen(false)}
        className="absolute top-full right-0 flex min-w-full flex-col gap-s4 rounded-popover bg-surface p-s4 whitespace-nowrap shadow-float [&[hidden]]:hidden"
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
  const section = useSectionInView(pathname, "experience,certificates,contact");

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
  const onMenuClosed = () => {
    document.body.style.overflow = "";
  };

  const current = (item: NavItem) => {
    if (item.href.startsWith("/#")) return section === item.key ? "location" : undefined;
    if (item.href === "/") return pathname === "/" && !section ? "page" : undefined;
    return pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined;
  };

  // The resume download is a file, and "/resume" is a page, so every item is an ordinary link.
  const link = (item: NavItem, className?: string) => (
    <Link key={item.key} href={item.href} className={cn(linkClass, className)} aria-current={current(item)}>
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
        scrolled ? "border-b border-rule bg-paper/92" : "border-b border-transparent bg-paper",
        hidden && "max-md:-translate-y-full",
      )}
    >
      <div className="container-page flex h-header items-center justify-between gap-s4 md:h-header-md">
        <Link href="/" translate="no" className="text-subheading font-semibold whitespace-nowrap text-ink">
          {name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-s5 md:flex xl:gap-s6">
          {others.map((item) => link(item, inMore(item) ? "hidden lg:inline" : undefined))}
          {more.length ? <MoreMenu>{more.map((item) => link(item))}</MoreMenu> : null}
          {contact ? (
            <Button variant="secondary" href={contact.href} aria-current={current(contact)}>
              {contact.label}
            </Button>
          ) : null}
        </nav>

        <button
          type="button"
          onClick={openMenu}
          className="inline-flex min-h-target items-center gap-s2 rounded-control px-s2 text-small font-medium text-ink md:hidden"
        >
          <Menu aria-hidden="true" size={20} strokeWidth={1.5} />
          Menu
        </button>
      </div>

      {/* Mobile menu: full-height sheet. Links close it; Escape closes it natively. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={onMenuClosed}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overscroll-contain bg-paper p-0 text-ink backdrop:bg-transparent"
      >
        <div className="container-page flex min-h-full flex-col">
          <div className="flex h-header shrink-0 items-center justify-between">
            <span translate="no" className="text-subheading font-semibold">
              {name}
            </span>
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex min-h-target items-center gap-s2 rounded-control px-s2 text-small font-medium"
            >
              <X aria-hidden="true" size={20} strokeWidth={1.5} />
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="mt-s6 flex flex-col items-start gap-s5">
            {others.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                onClick={closeMenu}
                aria-current={current(item)}
                className="text-heading text-ink"
              >
                {item.label}
              </Link>
            ))}
            {contact ? (
              <Button href={contact.href} onClick={closeMenu}>
                {contact.label}
              </Button>
            ) : null}
          </nav>
          <div className="mt-auto pt-s6 pb-s6" onClick={closeMenu}>
            {menuFooter}
          </div>
        </div>
      </dialog>
    </header>
  );
}
