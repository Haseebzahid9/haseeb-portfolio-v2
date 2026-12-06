import { DownloadSimple, EnvelopeSimple, Globe, LinkSimple } from "@phosphor-icons/react/dist/ssr";
import type { ReactNode } from "react";
import { siGithub } from "simple-icons";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { PublicSettings } from "@/lib/schemas/settings";

type SocialItem = NonNullable<PublicSettings["social"]>["items"][number];

function PlatformIcon({ platform }: { platform: SocialItem["platform"] }) {
  // Simple Icons ships no LinkedIn mark, so LinkedIn takes the neutral link icon beside its name.
  if (platform === "github") {
    return (
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
        <path d={siGithub.path} />
      </svg>
    );
  }
  if (platform === "email") return <Icon icon={EnvelopeSimple} />;
  if (platform === "website") return <Icon icon={Globe} />;
  return <Icon icon={LinkSimple} />;
}

const linkClass =
  "group inline-flex min-h-target items-center gap-s2 text-ink underline-offset-4 hover:text-accent-strong hover:underline";

function IconLabel({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <>
      <span className="text-ink-2 group-hover:text-accent-strong">{icon}</span>
      <span>{children}</span>
    </>
  );
}

/**
 * Icon links, each with a visible text label (FR-120, UI_UX 7.5). Web links open in a new tab and say so.
 * The CV link points at the download route, never at a storage URL (FR-044, FR-116a).
 */
export function SocialLinks({
  items,
  cv = false,
  className,
}: {
  items: SocialItem[];
  cv?: boolean;
  className?: string;
}) {
  if (!items.length && !cv) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-s5 text-small", className)}>
      {items.map((item) => {
        const web = item.url.startsWith("https://");
        return (
          <li key={`${item.platform}-${item.url}`}>
            <a href={item.url} className={linkClass} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <IconLabel icon={<PlatformIcon platform={item.platform} />}>
                {item.label}
                {web ? <span className="sr-only"> (opens in new tab)</span> : null}
              </IconLabel>
            </a>
          </li>
        );
      })}
      {cv ? (
        <li>
          {/* A file download, so a plain link rather than client navigation. */}
          <a href="/resume/download" className={linkClass}>
            <IconLabel icon={<Icon icon={DownloadSimple} />}>Download CV</IconLabel>
          </a>
        </li>
      ) : null}
    </ul>
  );
}
