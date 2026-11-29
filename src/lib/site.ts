/**
 * Temporary site constants for Phase 1. They are replaced by the settings service in Phase 2 and 3
 * (FR-086). Only facts verified in RESEARCH_REFERENCES section 1 appear here.
 */
export const site = {
  name: "Haseeb Raza", // CONF-01 still open: public name to be confirmed
  footerLine: "Computer science student in Lahore",
  github: "https://github.com/Haseebzahid9",
  linkedin: "https://www.linkedin.com/in/haseebraza4998/",
} as const;

export const primaryNav = [
  { label: "Work", href: "/work" },
  { label: "About", href: "/about" },
  // Resume is a redirect route handler, so it is a plain link, not a client-side navigation.
  { label: "Resume", href: "/resume", plain: true },
] as const;
