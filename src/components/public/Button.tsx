import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "quiet" | "danger";

type Common = {
  variant?: ButtonVariant;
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
  };

export type ButtonProps = AsButton | AsLink;

// UI_UX 7.6. Hover and press change colour and transform only (never transition: all).
const base =
  "inline-flex min-h-target items-center justify-center gap-s2 rounded-control px-s4 " +
  "text-small font-medium transition-[background-color,border-color,color,transform] " +
  "duration-(--dur-1) ease-out active:scale-[0.98] lg:pointer-fine:min-h-target-fine " +
  "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:bg-accent-strong active:bg-accent-strong",
  secondary: "border border-control bg-transparent text-ink hover:border-ink",
  quiet: "px-s2 text-accent hover:text-accent-strong hover:underline",
  danger: "bg-danger text-on-accent hover:bg-danger/90",
};

export function Button(props: ButtonProps) {
  const { variant = "primary", loading = false, className, children } = props;
  const classes = cn(base, variants[variant], className);
  const content = (
    <>
      {loading ? <LoaderCircle aria-hidden="true" size={16} strokeWidth={1.5} className="animate-spin" /> : null}
      {children}
    </>
  );

  if (props.href !== undefined) {
    const { href, variant: _v, loading: _l, className: _c, children: _ch, ...rest } = props;
    void _v;
    void _l;
    void _c;
    void _ch;
    const internal = href.startsWith("/") || href.startsWith("#");
    return internal ? (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    ) : (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  const { variant: _v, loading: _l, className: _c, children: _ch, type = "button", disabled, ...rest } = props;
  void _v;
  void _l;
  void _c;
  void _ch;
  return (
    <button type={type} className={classes} disabled={disabled || loading} aria-busy={loading || undefined} {...rest}>
      {content}
    </button>
  );
}
