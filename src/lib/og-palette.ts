/**
 * Colours for the generated sharing images. The image renderer cannot read CSS variables, so these mirror
 * src/styles/tokens.css (paper, surface, ink, ink-2, accent, rule, logo) and must change with it.
 */
export const ogPalette = {
  paper: "#e9eff7",
  surface: "#f6f9fc",
  ink: "#1b2b4b",
  ink2: "#46597a",
  accent: "#1f6f8b",
  logo: "#1b2b4b",
  logoEdge: "#3a4d70",
  onLogo: "#f6f9fc",
  rule: "#c6d2e2",
} as const;
