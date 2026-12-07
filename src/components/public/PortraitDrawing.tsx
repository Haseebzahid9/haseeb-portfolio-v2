const line = { stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" } as const;

// The photo disc, and the ink circle offset from it by 12 px at the desktop size.
const DISC = { x: 190, y: 196, r: 150 };
const RING = { x: DISC.x + 11, y: DISC.y + 11 };
const OUT = 14;
const IN = 8;
const ticks = [
  [RING.x + DISC.r - IN, RING.y, RING.x + DISC.r + OUT, RING.y],
  [RING.x - DISC.r - OUT, RING.y, RING.x - DISC.r + IN, RING.y],
  [RING.x, RING.y - DISC.r - OUT, RING.x, RING.y - DISC.r + IN],
  [RING.x, RING.y + DISC.r - IN, RING.x, RING.y + DISC.r + OUT],
];
// Where each leader leaves the ring (45 degrees) and the path to the end of its label.
const leaders = [
  { x: RING.x - 106, y: RING.y - 106, path: "L63 40 H0", label: "left-0 top-0" },
  { x: RING.x + 106, y: RING.y + 106, path: "L325 372 H400", label: "right-0 bottom-0 text-right" },
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

/**
 * The portrait framed like a technical drawing (Addendum 02 section 5.3): one thin circle offset from the disc,
 * registration ticks at 0, 90, 180 and 270 degrees, and up to two leader lines to labels. Static. The disc holds the
 * owner's initials until a portrait can be uploaded (owner decision, Task 7).
 */
export function PortraitDrawing({ name, labels }: { name: string; labels: string[] }) {
  const shown = leaders.slice(0, labels.length);
  return (
    <figure className="relative mx-auto aspect-square w-full max-w-portrait-sm text-ink lg:max-w-portrait">
      <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden="true" focusable="false" fill="none">
        <circle cx={DISC.x} cy={DISC.y} r={DISC.r} className="fill-sunken" />
        <text x={DISC.x} y={DISC.y} textAnchor="middle" dominantBaseline="central" className="fill-ink-2 font-display text-title">
          {initials(name)}
        </text>
        <circle cx={RING.x} cy={RING.y} r={DISC.r} {...line} />
        {ticks.map(([x1, y1, x2, y2]) => (
          <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} {...line} />
        ))}
        {shown.map(({ x, y, path }) => (
          <g key={path}>
            <path d={`M${x} ${y} ${path}`} {...line} />
            <circle cx={x} cy={y} r={3} fill="currentColor" />
          </g>
        ))}
      </svg>
      {shown.map(({ label }, index) => (
        <figcaption key={label} className={`absolute text-small leading-tight ${label}`}>
          {labels[index]}
        </figcaption>
      ))}
    </figure>
  );
}
