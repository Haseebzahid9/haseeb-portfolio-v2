/** Case-study section types and their default headings (FR-019, UI_UX 9.2). */
export const sectionTypes = [
  "overview",
  "problem",
  "motivation",
  "objectives",
  "solution",
  "features",
  "architecture",
  "process",
  "challenges",
  "decisions",
  "results",
  "lessons",
  "future",
  "gallery",
  "custom",
] as const;

export type SectionType = (typeof sectionTypes)[number];

export const sectionHeadings: Record<SectionType, string> = {
  overview: "Overview",
  problem: "Problem",
  motivation: "Motivation",
  objectives: "Objectives",
  solution: "Solution",
  features: "Features",
  architecture: "Architecture",
  process: "Process",
  challenges: "Challenges",
  decisions: "Decisions and trade-offs",
  results: "Results",
  lessons: "Lessons learned",
  // The line between done and planned stays visible.
  future: "Not built yet",
  gallery: "Gallery",
  custom: "More",
};
