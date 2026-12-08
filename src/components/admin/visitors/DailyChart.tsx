"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";

type Point = { day: string; visitors: number; pageViews: number };

const W = 800;
const H = 200;

/** A round top for the axis: 1, 2 or 5 times a power of ten, at least the largest value. */
export function niceMax(value: number): number {
  if (value <= 4) return 4;
  const power = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 5, 10].find((m) => m * power >= value) ?? 10;
  return step * power;
}

const shortDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/**
 * Page views per day as bars with visitors as a line over them, on one scale, with a legend. Pointer and arrow keys
 * move a crosshair that reads the day, visitors and page views.
 */
export function DailyChart({ points, labelledBy }: { points: Point[]; labelledBy: string }) {
  const [active, setActive] = useState<number | null>(null);
  const top = niceMax(Math.max(0, ...points.flatMap((p) => [p.visitors, p.pageViews])));
  const slot = W / Math.max(1, points.length);
  const x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * W : W / 2);
  const y = (v: number) => H - (v / top) * H;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.visitors).toFixed(1)}`).join(" ");
  const point = active === null ? null : points[active];

  const onPointer = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    setActive(Math.round(ratio * (points.length - 1)));
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = points.length - 1;
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity };
    if (!(event.key in moves)) return;
    event.preventDefault();
    setActive((current) => Math.min(Math.max((current ?? last) + moves[event.key], 0), last));
  };

  return (
    <div className="flex gap-s3">
      <div className="tabular flex h-50 flex-col justify-between text-right text-small text-ink-3" aria-hidden="true">
        <span>{top.toLocaleString("en-GB")}</span>
        <span>{(top / 2).toLocaleString("en-GB")}</span>
        <span>0</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div
          role="img"
          tabIndex={0}
          aria-labelledby={labelledBy}
          aria-describedby={point ? "daily-chart-readout" : undefined}
          onPointerMove={onPointer}
          onPointerLeave={() => setActive(null)}
          onKeyDown={onKey}
          onBlur={() => setActive(null)}
          className="relative h-50 touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            {[0, 0.5, 1].map((f) => (
              <line
                key={f}
                x1={0}
                x2={W}
                y1={H * f}
                y2={H * f}
                className="stroke-rule"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
            {points.map((p, i) => (
              <rect
                key={p.day}
                x={Math.min(Math.max(x(i) - slot * 0.3, 0), W - slot * 0.6)}
                y={y(p.pageViews)}
                width={slot * 0.6}
                height={H - y(p.pageViews)}
                rx={2}
                className={active === i ? "admin-column fill-accent/40" : "admin-column fill-accent/20"}
              />
            ))}
            {points.length > 1 ? <path d={`${line} L${W},${H} L0,${H} Z`} className="fill-accent/10" /> : null}
            <path
              d={line}
              fill="none"
              className="stroke-accent"
              strokeWidth={2.5}
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
            {point && active !== null ? (
              <line
                x1={x(active)}
                x2={x(active)}
                y1={0}
                y2={H}
                className="stroke-ink-3"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
          </svg>
          {point && active !== null ? (
            <>
              <span
                aria-hidden="true"
                className="absolute size-s3 -translate-x-1/2 -translate-y-1/2 rounded-chip border-2 border-surface bg-accent"
                style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(point.visitors) / H) * 100}%` }}
              />
              <div
                id="daily-chart-readout"
                className="tabular pointer-events-none absolute top-0 z-10 flex flex-col rounded-media border border-rule bg-surface px-s3 py-s2 shadow-card text-small whitespace-nowrap"
                style={
                  x(active) > W / 2
                    ? { right: `calc(${100 - (x(active) / W) * 100}% + 12px)` }
                    : { left: `calc(${(x(active) / W) * 100}% + 12px)` }
                }
              >
                <span className="font-medium">{shortDay(point.day)}</span>
                <span>Visitors {point.visitors.toLocaleString("en-GB")}</span>
                <span className="text-ink-2">Page views {point.pageViews.toLocaleString("en-GB")}</span>
              </div>
            </>
          ) : null}
        </div>
        <ul className="order-last mt-s3 flex flex-wrap gap-s5 text-label text-ink-2">
          <li className="inline-flex items-center gap-s2">
            <span aria-hidden="true" className="h-0.5 w-s5 bg-accent" />
            Visitors
          </li>
          <li className="inline-flex items-center gap-s2">
            <span aria-hidden="true" className="size-s3 rounded-media bg-accent/20" />
            Page views
          </li>
        </ul>
        <div className="mt-s2 flex justify-between text-small text-ink-3" aria-hidden="true">
          <span>{points.length ? shortDay(points[0].day) : ""}</span>
          <span>{points.length > 2 ? shortDay(points[Math.floor((points.length - 1) / 2)].day) : ""}</span>
          <span>{points.length > 1 ? shortDay(points[points.length - 1].day) : ""}</span>
        </div>
      </div>
    </div>
  );
}
