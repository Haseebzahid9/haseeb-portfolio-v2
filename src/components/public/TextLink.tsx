import Link from "next/link";
import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr/ArrowSquareOut";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

type TextLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children"> & {
  href: string;
  /** Repository and demo links open in a new tab with an icon and an accessible suffix (UI_UX 11). */
  external?: boolean;
  children: ReactNode;
};

/** Link inside prose (UI_UX 7.7). Style lives in globals.css as .text-link. */
export function TextLink({ href, external = false, className, children, ...rest }: TextLinkProps) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn("text-link inline-flex items-baseline gap-s1", className)}
        {...rest}
      >
        <span>
          {children} <span className="sr-only">(opens in new tab)</span>
        </span>
        <Icon icon={ArrowSquareOut} size="inline" className="self-center" />
      </a>
    );
  }
  const internal = href.startsWith("/") || href.startsWith("#");
  return internal ? (
    <Link href={href} className={cn("text-link", className)} {...rest}>
      {children}
    </Link>
  ) : (
    <a href={href} className={cn("text-link", className)} {...rest}>
      {children}
    </a>
  );
}
