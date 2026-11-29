"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/public/Button";
import { cn } from "@/lib/cn";
import { primaryNav, site } from "@/lib/site";

const HIDE_AFTER = 64; // px scrolled before the header hides on small screens (UI_UX 8.1)
const SCROLLED_AT = 8; // px scrolled before the bottom rule appears

export function SiteHeader() {
  const pathname = usePathname();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);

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

  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-40 transition-transform duration-(--dur-3) ease-out",
        scrolled ? "border-b border-rule bg-paper/92" : "border-b border-transparent bg-paper",
        hidden && "max-md:-translate-y-full",
      )}
    >
      <div className="container-page flex h-header items-center justify-between md:h-header-md">
        <Link href="/" translate="no" className="text-subheading font-semibold text-ink">
          {site.name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-s6 md:flex">
          {primaryNav.map((item) => {
            const cls =
              "text-small text-ink-2 hover:text-ink aria-[current=page]:text-ink aria-[current=page]:underline " +
              "aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8";
            return "plain" in item ? (
              <a key={item.href} href={item.href} className={cls}>
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={cls}
                aria-current={isCurrent(item.href) ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
          <Button variant="secondary" href="/contact" aria-current={isCurrent("/contact") ? "page" : undefined}>
            Contact
          </Button>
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
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-paper p-0 text-ink backdrop:bg-transparent"
      >
        <div className="container-page flex h-full flex-col">
          <div className="flex h-header items-center justify-between">
            <span translate="no" className="text-subheading font-semibold">
              {site.name}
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
          <nav aria-label="Menu" className="mt-s7 flex flex-col gap-s5">
            {primaryNav.map((item) => (
              <a key={item.href} href={item.href} onClick={closeMenu} className="text-heading text-ink">
                {item.label}
              </a>
            ))}
            <Button href="/contact" onClick={closeMenu} className="self-start">
              Contact
            </Button>
          </nav>
          <ul className="mt-auto flex gap-s5 pb-s7 text-small">
            <li>
              <a href={site.github} className="text-link" target="_blank" rel="noopener noreferrer">
                GitHub <span className="sr-only">(opens in new tab)</span>
              </a>
            </li>
            <li>
              <a href={site.linkedin} className="text-link" target="_blank" rel="noopener noreferrer">
                LinkedIn <span className="sr-only">(opens in new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </dialog>
    </header>
  );
}
