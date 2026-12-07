/**
 * Date ranges for the admin Visitors report (Addendum 02 section 7). Days are UTC, matching the daily totals.
 * A range is [from, to): from midnight of the first day to midnight after the last day.
 */

export const presets = [
  { key: "7d", label: "Last 7 days", days: 7 },
  { key: "30d", label: "Last 30 days", days: 30 },
  { key: "90d", label: "Last 90 days", days: 90 },
  { key: "365d", label: "Last 12 months", days: 365 },
] as const;

export type PresetKey = (typeof presets)[number]["key"];

/** Raw rows are kept 13 months, so a longer range would show empty days as zeros. */
export const MAX_RANGE_DAYS = 396;

export type Range = {
  key: PresetKey | "custom";
  label: string;
  from: Date;
  to: Date;
  /** The period of the same length just before, for the change column. */
  previousFrom: Date;
  days: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;
const isoDay = /^\d{4}-\d{2}-\d{2}$/;

export const dayKey = (date: Date) => date.toISOString().slice(0, 10);

function startOfUtcDay(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

function parseDay(value: string | undefined): Date | null {
  if (!value || !isoDay.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || dayKey(date) !== value ? null : date;
}

function build(key: Range["key"], label: string, from: Date, to: Date): Range {
  const days = Math.round((to.getTime() - from.getTime()) / DAY_MS);
  return { key, label, from, to, previousFrom: new Date(from.getTime() - days * DAY_MS), days };
}

/**
 * Reads ?range=7d|30d|90d|365d, or ?from=YYYY-MM-DD&to=YYYY-MM-DD (both days included). Anything invalid falls back
 * to the last 30 days, which include today.
 */
export function parseRange(params: { range?: string; from?: string; to?: string }, now = new Date()): Range {
  const end = new Date(startOfUtcDay(now).getTime() + DAY_MS);
  const first = parseDay(params.from);
  const last = parseDay(params.to);
  if (first && last && first <= last) {
    const to = new Date(Math.min(last.getTime() + DAY_MS, end.getTime()));
    const from = new Date(Math.max(first.getTime(), to.getTime() - MAX_RANGE_DAYS * DAY_MS));
    if (from < to) return build("custom", `${dayKey(from)} to ${dayKey(new Date(to.getTime() - DAY_MS))}`, from, to);
  }
  const preset = presets.find((p) => p.key === params.range) ?? presets[1];
  return build(preset.key, preset.label, new Date(end.getTime() - preset.days * DAY_MS), end);
}

/** Every day in the range, for a series with no gaps. */
export function daysIn(range: Pick<Range, "from" | "to">): string[] {
  const out: string[] = [];
  for (let t = range.from.getTime(); t < range.to.getTime(); t += DAY_MS) out.push(dayKey(new Date(t)));
  return out;
}

/** "+12%", "-5%", "0%", or null when there is nothing earlier to compare with. */
export function change(current: number, previous: number): string | null {
  if (previous === 0) return current === 0 ? "0%" : null;
  const pct = Math.round(((current - previous) / previous) * 100);
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

/** 0 to 59 s as "42 s", then "3 min 5 s", then "1 h 4 min". */
export function formatDuration(ms: number | null | undefined): string {
  if (ms === null || ms === undefined || !Number.isFinite(ms)) return "None";
  const seconds = Math.round(ms / 1000);
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ${seconds % 60} s`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

/** Query string for a range, so links and the CSV export keep the same period. */
export function rangeQuery(range: Range): string {
  return range.key === "custom"
    ? `from=${dayKey(range.from)}&to=${dayKey(new Date(range.to.getTime() - DAY_MS))}`
    : `range=${range.key}`;
}
