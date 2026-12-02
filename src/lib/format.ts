import type { PublicSettings } from "@/lib/schemas/settings";

/** A fact the owner has not supplied yet. Rendered visibly, never replaced by invented copy. */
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

export type StatusItem = { term: string; value: string };

/** The hero status line (FR-003). Availability is omitted when the owner is not looking. */
export function statusItems({ identity, availability }: PublicSettings): StatusItem[] {
  const study = [identity?.programme, identity?.institution].filter(Boolean).join(", ");
  const items: StatusItem[] = [
    { term: "Studying", value: study || tbd("Programme and institution") },
    { term: "Graduating", value: identity?.graduationYear ? String(identity.graduationYear) : tbd("Graduation year") },
    { term: "Based in", value: identity?.location ?? tbd("Location") },
  ];
  if (!availability) items.push({ term: "Availability", value: tbd("Availability") });
  else if (availability.state !== "not_looking") {
    const parts: string[] = [availabilityText[availability.state]];
    if (availability.detail) parts.push(availability.detail);
    if (availability.availableFrom) parts.push(`from ${formatMonth(availability.availableFrom)}`);
    items.push({ term: "Availability", value: parts.join(", ") });
  }
  return items;
}

/** Plain-text paragraphs split on blank lines. Markdown formatting arrives with the Phase 4 pipeline. */
export function paragraphs(value: string): string[] {
  return value
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
