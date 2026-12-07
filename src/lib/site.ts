/** Used only when no database is configured. Everything else comes from the settings (FR-125). */
export const site = {
  /** Head and shoulders crop of content/assets/portrait.jpg. Upload from the admin arrives in Task 19. */
  portrait: "/portrait.webp",
  name: "Haseeb Raza",
} as const;

/** localStorage key set by "Don't track me" on /privacy. */
export const OPT_OUT_KEY = "analytics-opt-out";
