import { formatDuration } from "./range";

type EventRow = {
  name: string;
  path: string;
  project: string | null;
  section: string | null;
  target: string | null;
  durationMs: number | null;
  scrollPct: number | null;
};

const after = (ms: number | null) => (ms === null ? "" : ` after ${formatDuration(ms)}`);
const scrolled = (pct: number | null, verb = "scrolled") => (pct === null ? "" : `, ${verb} ${pct}%`);

/** One line of the session journey in plain words (Addendum 02 section 7). */
export function describeEvent(event: EventRow): string {
  switch (event.name) {
    case "page_view":
      return `Opened ${event.path}`;
    case "page_leave":
      return `Left ${event.path}${after(event.durationMs)}${scrolled(event.scrollPct)}`;
    case "section_view":
      return `Reached the ${event.section ?? "unnamed"} section of ${event.path}`;
    case "project_sheet_open":
      return `Opened the project ${event.project ?? "not known"}`;
    case "project_sheet_close":
      return `Closed the project ${event.project ?? "not known"}${after(event.durationMs)}${scrolled(event.scrollPct, "read")}`;
    case "demo_play":
      return `Played the demo of ${event.project ?? "a project"}`;
    case "resume_view":
      return "Viewed the CV";
    case "resume_download":
      return "Downloaded the CV";
    case "outbound_click":
      return event.target === "email" ? "Opened an email link" : `Followed a link to ${event.target ?? "another site"}`;
    case "contact_submit":
      return "Sent a message";
    case "assistant_open":
      return "Opened the guide";
    case "assistant_question":
      return "Asked the guide a question";
    case "filter_use":
      return event.target === "search" ? "Searched the projects" : `Filtered projects by ${event.target ?? "a filter"}`;
    default:
      return event.name;
  }
}
