import Link from "next/link";
import { TextLink } from "@/components/public/TextLink";
import { site } from "@/lib/site";

// Cached so the year is computed once per build and revalidation (FR-011), not per request.
async function Year() {
  "use cache";
  return new Date().getFullYear();
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-rule pt-s8 pb-s6">
      <div className="container-page flex flex-col gap-s7">
        <div className="flex flex-col gap-s6 md:flex-row md:items-start md:justify-between">
          <div>
            <p translate="no" className="text-subheading font-semibold">
              {site.name}
            </p>
            <p className="mt-s1 text-small text-ink-2">{site.footerLine}</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-s6 gap-y-s3 text-small md:flex md:gap-s6">
            <li>
              <Link href="/work" className="text-ink-2 hover:text-ink">
                Work
              </Link>
            </li>
            <li>
              <Link href="/about" className="text-ink-2 hover:text-ink">
                About
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-ink-2 hover:text-ink">
                Contact
              </Link>
            </li>
            <li>
              <a href="/resume" className="text-ink-2 hover:text-ink">
                Resume
              </a>
            </li>
            <li>
              <TextLink href={site.github} external>
                GitHub
              </TextLink>
            </li>
            <li>
              <TextLink href={site.linkedin} external>
                LinkedIn
              </TextLink>
            </li>
          </ul>
        </div>
        <div className="flex flex-col gap-s2 text-small text-ink-3 md:flex-row md:justify-between">
          <p>
            © <Year /> <span translate="no">{site.name}</span>
          </p>
          <Link href="/about#colophon" className="text-link">
            How this site is built
          </Link>
        </div>
      </div>
    </footer>
  );
}
