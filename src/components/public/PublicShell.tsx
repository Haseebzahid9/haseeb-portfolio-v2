import { Suspense, type ReactNode } from "react";
import { Analytics } from "@/components/public/Analytics";
import { GridOverlay } from "@/components/public/GridOverlay";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader, SiteHeaderView } from "@/components/public/SiteHeader";
import { SocialLinks } from "@/components/public/SocialLinks";
import { navItems, socialLinks } from "@/lib/layout-content";
import { site } from "@/lib/site";
import { getSettings } from "@/server/content";

/** Skip link, header, main and footer, shared by the public layout and the site-wide 404. */
export async function PublicShell({ children }: { children: ReactNode }) {
  const settings = await getSettings();
  const header = {
    name: settings.identity?.displayName ?? site.name,
    items: navItems(settings),
    menuFooter: <SocialLinks items={socialLinks(settings)} cv />,
  };
  return (
    <>
      {/* First focusable element on every page (NFR-023). */}
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-s4 focus:left-s4 focus:z-50 focus:rounded-control focus:bg-surface focus:px-s4 focus:py-s3 focus:text-small focus:font-medium"
      >
        Skip to content
      </a>
      {/* The active link depends on the URL, which a prerendered shell does not know (Cache Components). */}
      <Suspense fallback={<SiteHeaderView {...header} pathname="" />}>
        <SiteHeader {...header} />
      </Suspense>
      <main id="content" tabIndex={-1} className="display-headings flex-1 outline-none">
        {children}
      </main>
      <SiteFooter settings={settings} />
      {/* Reads the URL, which a prerendered shell does not know. */}
      <Suspense fallback={null}>
        <Analytics />
      </Suspense>
      {process.env.NODE_ENV !== "production" ? <GridOverlay /> : null}
    </>
  );
}
