import { cn } from "@/lib/cn";

/**
 * The H logo: two forward-leaning blades and a slanted bar, in light colours on a navy disc (owner decision after
 * Task 9). On a navy band the colours flip, so the disc stays visible. The disc departs from Addendum 02 section 2,
 * row 19, which keeps round shapes to the portrait and the guide launcher.
 *
 * The same geometry is written out in scripts/brand-assets.ts and OgCard; change all three together.
 */
export const markGeometry = {
  viewBox: 48,
  blades: [
    "M2 44C6 31 11 17 19 4C19 15 16 30 11 44Z",
    "M26 44C30 31 35 17 43 4C43 15 40 30 35 44Z",
  ],
  bar: "M10 36L36 21V27L10 42Z",
  /** Centres the H in the disc. */
  inDisc: "translate(24 24) scale(0.62) translate(-22.5 -24)",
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
  const { blades, bar, inDisc, viewBox } = markGeometry;
  const flipped = tone === "on-navy";
  return (
    <svg
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      width={size}
      height={size}
      className="shrink-0"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true, focusable: false })}
    >
      <circle cx={viewBox / 2} cy={viewBox / 2} r={viewBox / 2} className={flipped ? "fill-paper" : "fill-navy"} />
      <g transform={inDisc}>
        <path d={bar} className={flipped ? "fill-accent" : "fill-teal-on-navy"} />
        {blades.map((d) => (
          <path key={d} d={d} className={flipped ? "fill-navy" : "fill-paper"} />
        ))}
      </g>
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
