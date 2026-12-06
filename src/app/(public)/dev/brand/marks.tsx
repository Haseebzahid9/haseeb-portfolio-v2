/**
 * Three H monogram candidates for Task 4. All share the same frame: a 48 unit square, two vertical strokes with square
 * ends, a crossbar drawn as a connection line and a solid square node at the centre. Strokes follow currentColor so the
 * mark works on paper and on navy; the node uses the accent. The chosen variant becomes src/components/brand/Logo.tsx.
 */

export type BrandVariant = { key: "a" | "b" | "c"; name: string; note: string };

export const brandVariants: BrandVariant[] = [
  {
    key: "a",
    name: "Plain bar",
    note: "Strokes 5 units, a 3 unit crossbar, an 8 unit node. The most neutral of the three and the easiest to draw by hand.",
  },
  {
    key: "b",
    name: "Heavy strokes, thin line",
    note: "Strokes 7 units against a 2 unit crossbar and a 10 unit node. Holds up best at 16 px because the strokes carry the letter and the node stays visible.",
  },
  {
    key: "c",
    name: "Jogged trace",
    note: "The crossbar steps up and down through the node like a signal trace on a board. The most specific to engineering and the least like a plain letter H.",
  },
];

export function BrandMark({
  variant,
  tone,
  size,
}: {
  variant: BrandVariant["key"];
  tone: "default" | "on-navy";
  size: number;
}) {
  const node = tone === "on-navy" ? "fill-accent-wash" : "fill-accent";
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 48 48"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      fill="currentColor"
    >
      {variant === "a" ? (
        <>
          <rect x="8" y="4" width="5" height="40" />
          <rect x="35" y="4" width="5" height="40" />
          <rect x="13" y="22.5" width="22" height="3" />
          <rect x="20" y="20" width="8" height="8" className={node} />
        </>
      ) : null}
      {variant === "b" ? (
        <>
          <rect x="6" y="4" width="7" height="40" />
          <rect x="35" y="4" width="7" height="40" />
          <rect x="13" y="23" width="22" height="2" />
          <rect x="19" y="19" width="10" height="10" className={node} />
        </>
      ) : null}
      {variant === "c" ? (
        <>
          <rect x="8" y="4" width="5" height="40" />
          <rect x="35" y="4" width="5" height="40" />
          <path d="M13 17H24V31H35" fill="none" stroke="currentColor" strokeWidth="3" />
          <rect x="20" y="20" width="8" height="8" className={node} />
        </>
      ) : null}
    </svg>
  );
}
