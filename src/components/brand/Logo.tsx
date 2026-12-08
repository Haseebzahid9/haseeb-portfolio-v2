import { cn } from "@/lib/cn";

/**
 * The H logo: two forward-leaning blades and a slanted bar in near-white on a navy rounded square with a faint edge
 * (Addendum 03 section 5, Amendment 1). The edge keeps the square visible on the navy bands, so the colours
 * never flip. With draw, the strokes draw in once (none with reduced motion).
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
  /** Draw the strokes in once. */
  draw?: boolean;
  className?: string;
};

function Mark({ size, label, draw }: { size: number; label?: string; draw?: boolean }) {
  const { blades, bar, inDisc, viewBox } = markGeometry;
  return (
    <svg
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      width={size}
      height={size}
      className="shrink-0"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true, focusable: false })}
    >
      <rect x={0.5} y={0.5} width={viewBox - 1} height={viewBox - 1} rx={viewBox / 4} className="fill-logo stroke-logo-edge" strokeWidth={1} />
      <g transform={inDisc} className={cn("fill-on-logo", draw && "logo-draw stroke-on-logo")}>
        <path d={bar} pathLength={1} />
        {blades.map((d) => (
          <path key={d} d={d} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}

export function Logo({ variant = "mark", tone = "default", size = 32, name = "Haseeb Raza", draw, className }: LogoProps) {
  if (variant === "mark") {
    return (
      <span className={cn("inline-flex", tone === "on-navy" ? "text-paper" : "text-ink", className)}>
        <Mark size={size} label={name} draw={draw} />
      </span>
    );
  }
  return (
    <span
      className={cn("inline-flex items-center gap-s3", tone === "on-navy" ? "text-paper" : "text-ink", className)}
    >
      <Mark size={size} draw={draw} />
      <span className="text-subheading font-semibold whitespace-nowrap" translate="no">
        {name}
      </span>
    </span>
  );
}
