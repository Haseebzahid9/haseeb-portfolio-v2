import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { CopyEmail } from "@/components/public/CopyEmail";
import { SocialLinks } from "@/components/public/SocialLinks";
import { navItems, socialLinks } from "@/lib/layout-content";
import type { PublicSettings } from "@/lib/schemas/settings";
import { site } from "@/lib/site";

// Cached so the year is computed once per build and revalidation (FR-011), not per request.
async function Year() {
  "use cache";
  return new Date().getFullYear();
}

const linkClass =
  "inline-flex min-h-target items-center text-small text-on-navy underline-offset-4 hover:text-teal-on-navy hover:underline";

const legal = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  // The opt-out control sits in the privacy page's analytics section (Addendum 02 section 6).
  { href: "/privacy#do-not-track", label: "Don't track me" },
];

/**
 * The end of every public page, on navy (Addendum 02 section 5.9, FR-120): who this is, where to go, how to reach
 * him, then the legal links, the year and a way back to the top (Addendum 03 section 7).
 */
export function SiteFooter({ settings, launcher = false }: { settings: PublicSettings; launcher?: boolean }) {
  const { footer } = settings;
  const name = settings.identity?.displayName ?? site.name;
  const nav = footer?.showNav === false ? [] : navItems(settings);
  return (
    <footer className="display-headings mt-auto border-t border-navy-rule bg-navy text-on-navy">
      {/* The extra space keeps the guide button off the last links. */}
      <div className={`container-page flex flex-col gap-s7 pt-s8 ${launcher ? "pb-s9" : "pb-s6"}`}>
        <div className="flex flex-col gap-s4 border-b border-navy-rule pb-s7 lg:flex-row lg:items-center lg:justify-between">
          <h2 className="text-title">{footer?.heading ?? "Let's build something together"}</h2>
          {settings.contact?.publicEmail ? <CopyEmail email={settings.contact.publicEmail} tone="on-navy" /> : null}
        </div>
        <div className="grid gap-s7 md:grid-cols-12 md:gap-x-s5">
          <div className="flex flex-col gap-s2 md:col-span-5">
            <Logo variant="wordmark" tone="on-navy" name={name} size={32} />
            {footer?.roleLine ? <p className="mt-s3 max-w-reading text-body text-on-navy">{footer.roleLine}</p> : null}
            {footer?.locationLine ? <p className="text-small text-on-navy-2">{footer.locationLine}</p> : null}
          </div>

          {nav.length ? (
            <nav aria-label="Footer" className="md:col-span-3">
              <h2 className="text-subheading">Pages</h2>
              <ul className="mt-s3 grid grid-cols-2 gap-x-s5">
                {nav.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="md:col-span-4">
            <h2 className="text-subheading">Elsewhere</h2>
            <SocialLinks
              items={socialLinks(settings)}
              cv={footer?.showCvLink ?? true}
              tone="on-navy"
              className="mt-s3 flex-col"
            />
          </div>
        </div>

        <div className="flex flex-col gap-s3 border-t border-navy-rule pt-s5 text-small text-on-navy-2 md:flex-row md:items-center md:justify-between">
          <p>
            &copy; <Year /> <span translate="no">{name}</span>
          </p>
          <ul className="flex flex-wrap gap-x-s5">
            {legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/about#colophon" className={linkClass}>
                How this site is built
              </Link>
            </li>
            <li>
              <a href="#content" className={linkClass}>
                Back to top
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
