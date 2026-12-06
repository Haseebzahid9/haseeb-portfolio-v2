/**
 * Facts the owner has not supplied are never shown to visitors (Addendum 02 section 1, item 2): empty fields
 * and placeholder sentences are simply left out. The admin lists what is missing (Needs review, Task 19).
 */
export function Tbd(_props: { children?: string; className?: string }) {
  return null;
}

/** The value, or null when it is a placeholder marker, so callers can leave the row out. */
// vibe-ignore: this only tests for the internal marker so the row can be left out; nothing is printed
export const fact = (value: string): string | null => (value.startsWith("[TBD]") ? null : value);
