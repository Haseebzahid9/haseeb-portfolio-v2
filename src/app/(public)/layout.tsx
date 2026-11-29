import { GridOverlay } from "@/components/public/GridOverlay";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";

export default function PublicLayout({ children }: LayoutProps<"/">) {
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
