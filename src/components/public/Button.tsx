import Link from "next/link";
import { CircleNotch } from "@phosphor-icons/react/dist/ssr/CircleNotch";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "outline" | "text" | "danger";

type Common = {
  variant?: ButtonVariant;
  /** Set on a navy band. */
  tone?: "default" | "on-navy";
  /** Fully rounded ends, for the one primary action of a card. */
  pill?: boolean;
  /** Shows a spinner before the label and disables the control. The label stays. */
  loading?: boolean;
  className?: string;
  children: ReactNode;
};

type AsButton = Common &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
    href?: undefined;
  };

type AsLink = Common &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children" | "href"> & {
    href: string;
    /** Passed to the router link, for links that open over the page. */
    scroll?: boolean;
  };

export type ButtonProps = AsButton | AsLink;

// UI_UX 7.6. Hover and press change colour and transform only (never transition: all).
const base =
  "inline-flex min-h-target items-center justify-center gap-s2 px-s4 " +
  "text-small font-medium transition-[background-color,border-color,color,transform] " +
  "duration-(--dur-press) ease-out active:scale-[0.97] lg:pointer-fine:min-h-target-fine " +
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 disabled:cursor-not-allowed disabled:opacity-50";

// On a navy band the accent colours change to the on-navy set (Addendum 02 section 3).
const onNavy: Partial<Record<ButtonVariant, string>> = {
  primary: "bg-teal-on-navy text-navy hover:bg-on-navy active:bg-on-navy",
  outline: "border-navy-rule text-on-navy hover:border-on-navy",
  text: "text-teal-on-navy hover:text-on-navy",
};

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-strong active:bg-accent-strong",
  outline: "border border-control bg-transparent text-ink hover:border-ink",
  text: "px-s2 text-accent hover:text-accent-strong hover:underline",
  danger: "bg-danger text-on-accent hover:bg-danger/90",
};

export function Button(props: ButtonProps) {
  const { variant = "primary", tone = "default", loading = false, pill = false, className, children } = props;
  const classes = cn(base, pill ? "rounded-chip" : "rounded-button", tone === "on-navy" ? (onNavy[variant] ?? variants[variant]) : variants[variant], className);
  const content = (
    <>
      {loading ? <Icon icon={CircleNotch} size="inline" className="animate-spin" /> : null}
      {children}
    </>
  );

  if (props.href !== undefined) {
    const { href, scroll, variant: _v, tone: _t, loading: _l, pill: _p, className: _c, children: _ch, ...rest } = props;
    void _p;
    void _v;
    void _t;
    void _l;
    void _c;
    void _ch;
    // A file download stays a plain link, so the router never prefetches or intercepts it.
    const internal = (href.startsWith("/") || href.startsWith("#")) && props.download === undefined;
    return internal ? (
      <Link href={href} scroll={scroll} className={classes} {...rest}>
        {content}
      </Link>
    ) : (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  const { variant: _v, tone: _t, loading: _l, pill: _p, className: _c, children: _ch, type = "button", disabled, ...rest } = props;
  void _p;
  void _v;
  void _t;
  void _l;
  void _c;
  void _ch;
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
}
