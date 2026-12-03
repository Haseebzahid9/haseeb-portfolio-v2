import Link from "next/link";
import { SocialLinks } from "@/components/public/SocialLinks";
import { Tbd } from "@/components/public/Tbd";
import { navItems, socialLinks } from "@/lib/layout-content";
import type { PublicSettings } from "@/lib/schemas/settings";
import { site } from "@/lib/site";

// Cached so the year is computed once per build and revalidation (FR-011), not per request.
async function Year() {
  "use cache";
  return new Date().getFullYear();
}

/** Name and role, navigation, then direct channels on a sunken background (FR-120). */
export function SiteFooter({ settings }: { settings: PublicSettings }) {
  const { footer } = settings;
  const name = settings.identity?.displayName ?? site.name;
  return (
    <footer className="mt-auto border-t border-rule bg-sunken pt-s8 pb-s6">
      <div className="container-page flex flex-col gap-s7">
        <div className="grid gap-s6 md:grid-cols-3 md:gap-s5">
          <div className="flex flex-col gap-s1">
            <p translate="no" className="text-subheading font-semibold">
              {name}
            </p>
            <p className="text-small text-ink-2">{footer?.roleLine ?? <Tbd>Role line</Tbd>}</p>
            <p className="text-small text-ink-2">{footer?.locationLine ?? <Tbd>Location</Tbd>}</p>
          </div>
          {footer?.showNav === false ? (
            <div />
          ) : (
            <nav aria-label="Footer">
              <ul className="grid grid-cols-2 gap-x-s5 text-small">
                {navItems(settings).map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-target items-center text-ink underline-offset-4 hover:underline"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <SocialLinks items={socialLinks(settings)} cv={footer?.showCvLink ?? true} className="flex-col" />
        </div>
        <div className="flex flex-col gap-s2 text-small text-ink-2 md:flex-row md:justify-between">
          <p>
            © <Year /> <span translate="no">{name}</span>
          </p>
          {/* Accent text on the sunken background uses accent-strong (UI_UX 7.1). */}
          <Link href="/about#colophon" className="text-accent-strong underline underline-offset-4">
            How this site is built
          </Link>
        </div>
      </div>
    </footer>
  );
}
