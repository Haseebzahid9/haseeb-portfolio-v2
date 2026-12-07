import type { PublicSettings } from "@/lib/schemas/settings";

/** A fact the owner has not supplied yet. Rendered visibly, never replaced by invented copy. */
// vibe-ignore: internal marker; components turn it into nothing and never print it (Addendum 02 section 1)
export const tbd = (what: string) => `[TBD] ${what}`;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** "2026-06-01" or "2026-06" becomes "June 2026". Parsed by hand so no time zone can shift the month. */
export function formatMonth(value: string): string {
  const [year, month] = value.split("-");
  return `${MONTHS[Number(month) - 1]} ${year}`;
}

/** "2026-12-05" becomes "5 December 2026", parsed by hand like formatMonth. */
export function formatDate(value: string): string {
  return `${Number(value.slice(8, 10))} ${formatMonth(value)}`;
}

export function monthRange(start: string, end: string | null, isCurrent: boolean): string {
  if (isCurrent) return `${formatMonth(start)} to present`;
  if (!end || end === start) return formatMonth(start);
  return `${formatMonth(start)} to ${formatMonth(end)}`;
}

/** Project period as a year or a year range (FR-005). Null when the owner has set no start date. */
export function yearRange(start: string | null, end: string | null, isOngoing: boolean): string | null {
  if (!start) return null;
  const from = start.slice(0, 4);
  if (isOngoing) return `${from} to present`;
  const to = end?.slice(0, 4);
  return to && to !== from ? `${from} to ${to}` : from;
}

const availabilityText = {
  internships: "Open to internships",
  junior: "Open to junior roles",
  freelance: "Open to freelance",
} as const;

/** The hero availability line (FR-003, Addendum 02 section 5.3). Null when unset or the owner is not looking. */
export function availabilityLine(availability: PublicSettings["availability"]): string | null {
  if (!availability || availability.state === "not_looking") return null;
  const parts: string[] = [availabilityText[availability.state]];
  if (availability.detail) parts.push(availability.detail);
  if (availability.availableFrom) parts.push(`from ${formatMonth(availability.availableFrom)}`);
  return parts.join(", ");
}

export type Counts = { projects: number; internships: number; technologies: number; certificates: number };

const countWords: [keyof Counts, string, string][] = [
  ["projects", "project", "projects"],
  ["internships", "internship", "internships"],
  ["technologies", "technology", "technologies"],
  ["certificates", "certificate", "certificates"],
];

/** One sentence of real counts (Addendum 02 sections 2 and 5.3). A count of zero is left out. */
export function countsSentence(counts: Counts): string | null {
  const parts = countWords.flatMap(([key, one, many]) =>
    counts[key] ? [`${counts[key]} ${counts[key] === 1 ? one : many}`] : [],
  );
  return parts.length ? `${parts.join(", ")}.` : null;
}

export type Block = { type: "text"; text: string } | { type: "list"; items: string[] };

/**
 * Paragraphs and "- " bullet lists, which is all the owner's short texts need (FR-114). Everything is
 * rendered as text, never as HTML. The full Markdown pipeline arrives with case studies (Phase 4).
 */
export function textBlocks(value: string): Block[] {
  return value
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const lines = part.split("\n").map((line) => line.trim());
      return lines.every((line) => line.startsWith("- "))
        ? { type: "list", items: lines.map((line) => line.slice(2).trim()) }
        : { type: "text", text: lines.join(" ") };
    });
}
