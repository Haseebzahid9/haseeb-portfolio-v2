import type { ReactNode } from "react";
import { GridOverlay } from "@/components/public/GridOverlay";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";

/** Skip link, header, main and footer, shared by the public layout and the site-wide 404. */
export function PublicShell({ children }: { children: ReactNode }) {
  return (
    <>
      {/* First focusable element on every page (NFR-023). */}
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-s4 focus:left-s4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-s4 focus:py-s3 focus:text-small focus:font-medium"
      >
        Skip to content
      </a>
      <SiteHeader />
      <main id="content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
      {process.env.NODE_ENV !== "production" ? <GridOverlay /> : null}
    </>
  );
}
