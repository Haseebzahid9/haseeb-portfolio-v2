import type { ReactNode } from "react";
import {
  siExpress,
  siFastapi,
  siFlask,
  siGithub,
  siJavascript,
  siMongodb,
  siMysql,
  siNodedotjs,
  siPython,
  siPytest,
  siReact,
  siSqlite,
  siVite,
} from "simple-icons";

/**
 * Building blocks for the Task 3 concept page. Nothing here ships: the page is a dev route (page.dev.tsx).
 * Task 5 turns the useful parts into real components (Logo, TechLogo, Portrait).
 */

type SimpleIcon = { path: string };

const marks: Record<string, SimpleIcon> = {
  python: siPython,
  flask: siFlask,
  "react.js": siReact,
  react: siReact,
  vite: siVite,
  sqlite: siSqlite,
  fastapi: siFastapi,
  pytest: siPytest,
  "node.js": siNodedotjs,
  "express.js": siExpress,
  mongodb: siMongodb,
  mysql: siMysql,
  javascript: siJavascript,
  github: siGithub,
};

const monogram = (name: string) =>
  name
    .replace(/[^A-Za-z0-9 ]/g, "")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

/** A technology mark: a monochrome Simple Icon, or a two-letter monogram when there is none. Always with its name. */
export function TechMark({ name }: { name: string }) {
  const icon = marks[name.toLowerCase()];
  return (
    <span className="inline-flex items-center gap-s2 text-small text-ink-2">
      {icon ? (
        <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={20} height={20} fill="currentColor">
          <path d={icon.path} />
        </svg>
      ) : (
        <span
          aria-hidden="true"
          className="grid size-5 place-items-center border border-control text-label leading-none text-ink-2"
        >
          {monogram(name)}
        </span>
      )}
      {name}
    </span>
  );
}

/**
 * The H mark sketched for the generated cover: two vertical strokes, a crossbar drawn as a connection line, a solid
 * node in the middle. Square ends. Task 4 replaces this with the real logo.
 */
export function HNode({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 48 48" className={className} fill="none">
      <path d="M10 6V42M38 6V42M10 24H38" stroke="currentColor" strokeWidth="3" strokeLinecap="butt" />
      <rect x="20" y="20" width="8" height="8" fill="var(--color-accent-wash)" />
    </svg>
  );
}

/** A static arrow that points up and to the right. It never moves (Addendum 02 section 2, row 25). */
export function ArrowUpRight() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 20 20" width={16} height={16} fill="none">
      <path d="M6 14L14 6M7 6H14V13" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** The solid availability dot. It is the one small round mark besides the portrait and the launcher. */
export function AvailabilityDot() {
  // vibe-ignore: the availability dot is a deliberate small round mark (Addendum 02 section 5.3)
  return <span aria-hidden="true" className="size-s2 rounded-full bg-success" />;
}

const line = { stroke: "currentColor", strokeWidth: 1, vectorEffect: "non-scaling-stroke" } as const;

/**
 * The portrait framed like a technical drawing (Addendum 02 section 5.3): the portrait, one thin circle offset by
 * 12 px, registration ticks at 0, 90, 180 and 270 degrees, and two leader lines to labels. Static. The portrait
 * file is not in content/assets yet, so a sunken disc with initials stands in and is labelled on the page.
 */
export function PortraitDrawing({
  labels,
  size = "large",
  children,
}: {
  labels: [string, string];
  size?: "large" | "small";
  children?: ReactNode;
}) {
  const cx = 190;
  const cy = 196;
  const r = 150;
  const ox = cx + 11;
  const oy = cy + 11;
  const ticks = [
    [ox + r - 8, oy, ox + r + 14, oy],
    [ox - r - 14, oy, ox - r + 8, oy],
    [ox, oy - r - 14, ox, oy - r + 8],
    [ox, oy + r - 8, ox, oy + r + 14],
  ];
  return (
    <figure className={size === "large" ? "mx-auto w-full max-w-[240px] sm:max-w-[293px] lg:max-w-[453px]" : "mx-auto w-full max-w-[293px]"}>
      <div className="relative aspect-square text-ink">
        <svg viewBox="0 0 400 400" className="absolute inset-0 size-full" aria-hidden="true" focusable="false" fill="none">
          <circle cx={cx} cy={cy} r={r} className="fill-sunken" />
          <circle cx={ox} cy={oy} r={r} {...line} />
          {ticks.map(([x1, y1, x2, y2]) => (
            <line key={`${x1}-${y1}`} x1={x1} y1={y1} x2={x2} y2={y2} {...line} />
          ))}
          {/* Leader 1: from the upper left of the circle to the label above it. */}
          <path d={`M${ox - 106} ${oy - 106} L${ox - 138} ${40} H0`} {...line} />
          <circle cx={ox - 106} cy={oy - 106} r={3} fill="currentColor" />
          {/* Leader 2: from the lower right of the circle to the label below it. */}
          <path d={`M${ox + 106} ${oy + 106} L${ox + 124} ${372} H400`} {...line} />
          <circle cx={ox + 106} cy={oy + 106} r={3} fill="currentColor" />
        </svg>
        <div className="absolute grid place-items-center" style={{ left: "47.5%", top: "49%", transform: "translate(-50%, -50%)" }}>
          {children}
        </div>
        <span className="absolute left-0 top-0 max-w-[85%] text-small leading-tight">{labels[0]}</span>
        <span className="absolute bottom-0 right-0 max-w-[85%] text-right text-small leading-tight">{labels[1]}</span>
      </div>
    </figure>
  );
}
