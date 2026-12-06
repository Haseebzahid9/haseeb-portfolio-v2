import { cn } from "@/lib/cn";

/**
 * The H logo (Addendum 02 section 3, variant B picked in Task 4): two heavy vertical strokes with square ends, a thin
 * crossbar drawn as a connection line, and a solid square node at the centre. Strokes follow the text colour so the
 * mark works on paper and on navy. The node is the accent on paper; on navy it takes the lighter teal (accent-wash is
 * the stand-in until Task 5 adds the teal-on-navy token).
 *
 * The same geometry is written out in app/icon.svg and scripts/brand-assets.ts; change all three together.
 */
export const markGeometry = {
  viewBox: 48,
  strokes: [
    { x: 6, y: 4, width: 7, height: 40 },
    { x: 35, y: 4, width: 7, height: 40 },
  ],
  bar: { x: 13, y: 23, width: 22, height: 2 },
  node: { x: 19, y: 19, width: 10, height: 10 },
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
  const { strokes, bar, node, viewBox } = markGeometry;
  return (
    <svg
      viewBox={`0 0 ${viewBox} ${viewBox}`}
      width={size}
      height={size}
      shapeRendering="crispEdges"
      fill="currentColor"
      className="shrink-0"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true, focusable: false })}
    >
      {strokes.map((rect) => (
        <rect key={rect.x} {...rect} />
      ))}
      <rect {...bar} />
      <rect {...node} className={tone === "on-navy" ? "fill-accent-wash" : "fill-accent"} />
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
