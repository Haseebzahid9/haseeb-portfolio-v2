import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { Globe } from "@phosphor-icons/react/dist/ssr/Globe";
import { FacebookLogo } from "@phosphor-icons/react/dist/ssr/FacebookLogo";
import { InstagramLogo } from "@phosphor-icons/react/dist/ssr/InstagramLogo";
import { LinkedinLogo } from "@phosphor-icons/react/dist/ssr/LinkedinLogo";
import { LinkSimple } from "@phosphor-icons/react/dist/ssr/LinkSimple";
import type { ReactNode } from "react";
import { siGithub } from "@/components/ui/simple-icons";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { PublicSettings } from "@/lib/schemas/settings";

type SocialItem = NonNullable<PublicSettings["social"]>["items"][number];

function PlatformIcon({ platform }: { platform: SocialItem["platform"] }) {
  // Simple Icons ships no LinkedIn mark (removed upstream), so LinkedIn uses the Phosphor brand glyph.
  if (platform === "github") {
    return (
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
        <path d={siGithub.path} />
      </svg>
    );
  }
  if (platform === "linkedin") return <Icon icon={LinkedinLogo} />;
  if (platform === "instagram") return <Icon icon={InstagramLogo} />;
  if (platform === "facebook") return <Icon icon={FacebookLogo} />;
  if (platform === "email") return <Icon icon={EnvelopeSimple} />;
  if (platform === "website") return <Icon icon={Globe} />;
  return <Icon icon={LinkSimple} />;
}

const linkClass = {
  default:
    "group inline-flex min-h-target items-center gap-s2 text-ink underline-offset-4 hover:text-accent-strong hover:underline",
  "on-navy":
    "group inline-flex min-h-target items-center gap-s2 text-on-navy underline-offset-4 hover:text-teal-on-navy hover:underline",
};
const iconClass = {
  default: "text-ink-2 group-hover:text-accent-strong",
  "on-navy": "text-on-navy-2 group-hover:text-teal-on-navy",
};

function IconLabel({ icon, tone, children }: { icon: ReactNode; tone: "default" | "on-navy"; children: ReactNode }) {
  return (
    <>
      <span className={iconClass[tone]}>{icon}</span>
      <span>{children}</span>
    </>
  );
}

/**
 * Round profile buttons for the contact card. The icon alone is the visible content, so each has an accessible name.
 * Hover fills the circle; pressing shrinks it slightly. Colour and transform only.
 */
export function SocialCircles({ items, cv = false }: { items: SocialItem[]; cv?: boolean }) {
  if (!items.length && !cv) return null;
  return (
    <ul className="flex flex-wrap items-center gap-s3">
      {items.map((item) => {
        const web = item.url.startsWith("https://");
        return (
          <li key={`${item.platform}-${item.url}`}>
            <a
              href={item.url}
              className="inline-grid size-target place-items-center rounded-chip border border-rule text-ink-2 transition-[background-color,border-color,color,transform] duration-(--dur-hover) ease-out hover:border-accent hover:bg-accent hover:text-on-accent active:scale-[0.97]"
              {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <PlatformIcon platform={item.platform} />
              <span className="sr-only">
                {item.label} profile{web ? " (opens in new tab)" : ""}
              </span>
            </a>
          </li>
        );
      })}
      {cv ? (
        <li className="ml-s2">
          {/* A file download, so a plain link rather than client navigation. */}
          <a href="/resume/download" className="text-link inline-flex min-h-target items-center gap-s2 text-small font-medium">
            <Icon icon={DownloadSimple} size="inline" />
            Download CV
          </a>
        </li>
      ) : null}
    </ul>
  );
}

/**
 * Icon links, each with a visible text label (FR-120, UI_UX 7.5). Web links open in a new tab and say so.
 * The CV link points at the download route, never at a storage URL (FR-044, FR-116a).
 */
export function SocialLinks({
  items,
  cv = false,
  tone = "default",
  className,
}: {
  items: SocialItem[];
  cv?: boolean;
  /** Set on a navy band. */
  tone?: "default" | "on-navy";
  className?: string;
}) {
  if (!items.length && !cv) return null;
  return (
    <ul className={cn("flex flex-wrap gap-x-s5 text-small", className)}>
      {items.map((item) => {
        const web = item.url.startsWith("https://");
        return (
          <li key={`${item.platform}-${item.url}`}>
            <a href={item.url} className={linkClass[tone]} {...(web ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              <IconLabel tone={tone} icon={<PlatformIcon platform={item.platform} />}>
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
          <a href="/resume/download" className={linkClass[tone]}>
            <IconLabel tone={tone} icon={<Icon icon={DownloadSimple} />}>Download CV</IconLabel>
          </a>
        </li>
      ) : null}
    </ul>
  );
}
