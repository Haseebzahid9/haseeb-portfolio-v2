import { cn } from "@/lib/cn";

/**
 * The H logo, second round of Task 4 after the owner rejected the plain monogram as generic: two tapered blades that
 * lean forward and a slanted bar across them. The blades follow the text colour so the mark works on paper and on navy.
 * The bar is the accent on paper; on navy it takes the lighter teal (accent-wash is the stand-in until Task 5 adds the
 * teal-on-navy token). This replaces the square-ended H described in Addendum 02 section 3, on the owner's instruction.
 *
 * The same geometry is written out in app/icon.svg and scripts/brand-assets.ts; change all three together.
 */
export const markGeometry = {
  viewBox: 48,
  blades: [
    "M2 44C6 31 11 17 19 4C19 15 16 30 11 44Z",
    "M26 44C30 31 35 17 43 4C43 15 40 30 35 44Z",
  ],
  bar: "M10 36L36 21V27L10 42Z",
} as const;

export type LogoTone = "default" | "on-navy";

type LogoProps = {
  /** mark is the H alone; wordmark adds the name beside it. */
  variant?: "mark" | "wordmark";
  tone?: LogoTone;
  /** Height of the mark in px. The wordmark text scales from the type scale, not from this. */
  size?: number;
  /** The name shown in the wordmark. Also the accessible name of a lone mark. */
  name?: string;
  className?: string;
};

function Mark({ size, tone, label }: { size: number; tone: LogoTone; label?: string }) {
  const { blades, bar, viewBox } = markGeometry;
  return (
    <svg
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      width={size}
      height={size}
      fill="currentColor"
      className="shrink-0"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true, focusable: false })}
    >
      <path d={bar} className={tone === "on-navy" ? "fill-accent-wash" : "fill-accent"} />
      {blades.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function Logo({ variant = "mark", tone = "default", size = 32, name = "Haseeb Raza", className }: LogoProps) {
  if (variant === "mark") {
    return (
      <span className={cn("inline-flex", tone === "on-navy" ? "text-paper" : "text-ink", className)}>
        <Mark size={size} tone={tone} label={name} />
      </span>
    );
  }
  return (
    <span
      className={cn("inline-flex items-center gap-s3", tone === "on-navy" ? "text-paper" : "text-ink", className)}
    >
      <Mark size={size} tone={tone} />
      <span className="text-subheading font-semibold whitespace-nowrap" translate="no">
        {name}
      </span>
    </span>
  );
}
