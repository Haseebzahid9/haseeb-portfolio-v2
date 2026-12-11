"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/public/Button";
import { ease, motionV4 } from "@/components/motion/timing";
import { cn } from "@/lib/cn";
import type { NavItem } from "@/lib/layout-content";
import { Logo } from "@/components/brand/Logo";
import { Icon } from "@/components/ui/Icon";

const SCROLLED_AT = 24; // px scrolled before the bar contracts into a capsule

/** Between 768 and 1023 px these move into the "More" menu (Addendum 01 section 2). */
const inMore = (item: NavItem) => item.key === "experience" || item.key === "certificates";

// The current item is marked three ways: aria-current, weight and the outline. The hidden bold copy of the label
// (data-label) keeps the width steady, so nothing shifts when the weight changes.
const linkClass =
  "relative inline-flex min-h-target flex-col items-center justify-center rounded-chip text-small text-on-navy-2 transition-colors duration-(--dur-fast) hover:text-on-navy aria-[current]:font-semibold aria-[current]:text-on-navy after:invisible after:block after:h-0 after:overflow-hidden after:font-semibold after:content-[attr(data-label)]";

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
        className="inline-flex min-h-target items-center gap-s1 px-s3 text-small text-on-navy-2 transition-colors duration-(--dur-fast) hover:text-on-navy"
      >
        More
        <Icon icon={CaretDown} size="inline" />
      </button>
      <div
        hidden={!open}
        onClick={() => setOpen(false)}
        className="absolute top-full right-0 flex min-w-full flex-col gap-s4 rounded-card border border-navy-rule bg-navy p-s4 whitespace-nowrap [&[hidden]]:hidden"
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
  const section = useSectionInView(pathname);
  const reduce = useReducedMotion();

  // Always visible (owner decision 6). After a little scrolling the bar contracts from both sides into a capsule.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLLED_AT);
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
  // The resume download is a file, and "/resume" is a page, so every item is an ordinary link.
  const link = (item: NavItem, inline = true, className?: string) => (
    <Link
      key={item.key}
      href={item.href}
      className={cn(linkClass, inline && (scrolled ? "px-s2" : "px-s3 xl:px-s4"), className)}
      aria-current={current(item)}
      data-label={item.label}
    >
      {inline && current(item) ? (
        // The one outline of the navigation: it glides to the new item (300 ms).
        <motion.span
          aria-hidden="true"
          layoutId="nav-outline"
          className="pointer-events-none absolute inset-x-0 inset-y-s1 border border-teal-on-navy"
          style={{ borderRadius: "50%" }}
          transition={{ duration: reduce ? 0 : motionV4.glide, ease: ease.inOut }}
        />
      ) : null}
      {item.label}
    </Link>
  );

  const contact = items.find((item) => item.key === "contact");
  const others = items.filter((item) => item.key !== "contact");
  const more = others.filter(inMore);

  return (
    <header ref={headerRef} className="pointer-events-none sticky top-0 z-40 px-s3 pt-s3 md:px-s5 [&_:focus-visible]:outline-teal-on-navy">
      {/* A floating pill. Its width change is a layout animation, which Motion plays with transforms only. */}
      <motion.div
        layout
        style={{ borderRadius: 999 }}
        transition={{ duration: reduce ? 0 : motionV4.glide, ease: ease.inOut }}
        className={cn(
          "pointer-events-auto mx-auto flex items-center justify-between border border-on-navy-2/40 bg-navy text-on-navy shadow-card",
          scrolled ? "h-14 w-fit max-w-full gap-s3 px-s3" : "h-header w-full max-w-page gap-s4 px-s4 md:h-header-md md:px-s5",
        )}
      >
        <motion.div layout="position" className="flex items-center">
          <Link href="/" aria-label={`${name}, home`} className="inline-flex min-h-target items-center rounded-chip">
            {scrolled ? (
              // The round H alone: the left end of the capsule.
              <Logo variant="mark" tone="on-navy" name={name} size={36} />
            ) : (
              <Logo variant="wordmark" tone="on-navy" name={name} size={28} draw />
            )}
          </Link>
        </motion.div>

        {/* layoutRoot: the header is sticky, so the outline is measured against the nav, not the page. */}
        <motion.nav layout="position" layoutRoot aria-label="Main" className="relative hidden items-center md:flex">
          {others.map((item) => link(item, true, inMore(item) ? "max-lg:hidden" : undefined))}
          {more.length ? <MoreMenu>{more.map((item) => link(item, false))}</MoreMenu> : null}
          {contact ? (
            <Link
              href={contact.href}
              aria-current={current(contact)}
              className={cn("inline-flex min-h-target-fine items-center rounded-chip border border-teal-on-navy text-small font-medium text-teal-on-navy transition-[background-color,color,transform] duration-(--dur-fast) hover:bg-teal-on-navy hover:text-navy active:scale-[0.97] aria-[current]:bg-teal-on-navy aria-[current]:text-navy pointer-coarse:min-h-target", scrolled ? "ml-s1 px-s4" : "ml-s3 px-s5")}
            >
              {contact.label}
            </Link>
          ) : null}
        </motion.nav>

        <button
          type="button"
          onClick={openMenu}
          className="inline-flex min-h-target items-center gap-s2 rounded-button px-s2 text-small font-medium text-on-navy md:hidden"
        >
          <span aria-hidden="true" className="menu-bars">
            <span />
            <span />
          </span>
          Menu
        </button>
      </motion.div>

      {/* Mobile menu: full-height sheet. Links close it; Escape closes it natively. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={onMenuClosed}
        className="menu-sheet pointer-events-auto display-headings fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overscroll-contain bg-navy p-0 text-on-navy backdrop:bg-transparent [&_:focus-visible]:outline-teal-on-navy"
      >
        <div className="container-page flex min-h-full flex-col">
          <div className="flex h-header shrink-0 items-center justify-between">
            <Logo variant="wordmark" tone="on-navy" name={name} size={28} />
            <button
              type="button"
              onClick={closeMenu}
              className="inline-flex min-h-target items-center gap-s2 rounded-button px-s2 text-small font-medium"
            >
              <span aria-hidden="true" className="menu-bars menu-bars-close">
                <span />
                <span />
              </span>
              Close
            </button>
          </div>
          <nav aria-label="Menu" className="mt-s6 flex flex-col items-start gap-s2 border-t border-navy-rule pt-s5">
            {others.map((item, index) => (
              <Link
                style={{ "--item": index } as React.CSSProperties}
                key={item.key}
                href={item.href}
                onClick={closeMenu}
                aria-current={current(item)}
                className="menu-item inline-flex min-h-target items-center text-title text-on-navy aria-[current]:text-teal-on-navy aria-[current]:underline aria-[current]:decoration-2 aria-[current]:underline-offset-8"
              >
                {item.label}
              </Link>
            ))}
            {contact ? (
              <Button href={contact.href} tone="on-navy" onClick={closeMenu} className="mt-s4">
                {contact.label}
              </Button>
            ) : null}
          </nav>
          <div className="mt-auto border-t border-navy-rule pt-s5 pb-s6" onClick={closeMenu}>
            {menuFooter}
          </div>
        </div>
      </dialog>
    </header>
  );
}
