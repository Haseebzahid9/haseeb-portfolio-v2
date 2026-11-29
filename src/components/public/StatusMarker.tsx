import { cn } from "@/lib/cn";

export type ProjectStatus = "shipped" | "in_progress" | "prototype" | "coursework" | "archived";

const labels: Record<ProjectStatus, string> = {
  shipped: "Shipped",
  in_progress: "In progress",
  prototype: "Prototype",
  coursework: "Coursework",
  archived: "Archived",
};

const colours: Record<ProjectStatus, string> = {
  shipped: "text-success",
  in_progress: "text-accent",
  prototype: "text-ink-2",
  coursework: "text-ink-2",
  archived: "text-ink-3",
};

function Shape({ status }: { status: ProjectStatus }) {
  // 12 px shapes (UI_UX 7.8). The word beside them carries the meaning, so the shape is decorative.
  const common = { width: 12, height: 12, viewBox: "0 0 12 12", "aria-hidden": true, focusable: false } as const;
  switch (status) {
    case "shipped":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="5.25" fill="currentColor" />
        </svg>
      );
    case "in_progress":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6 0.75 A5.25 5.25 0 0 1 6 11.25 Z" fill="currentColor" />
        </svg>
      );
    case "prototype":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "coursework":
      return (
        <svg {...common}>
          <rect x="0.75" y="0.75" width="10.5" height="10.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case "archived":
      return (
        <svg {...common}>
          <circle cx="6" cy="6" r="5.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <line x1="2.3" y1="9.7" x2="9.7" y2="2.3" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
}

/** Status as a small shape plus the word, so it never relies on colour alone (FR-017). */
export function StatusMarker({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-s2 text-small text-ink", className)}>
      <span className={colours[status]}>
        <Shape status={status} />
      </span>
      {labels[status]}
    </span>
  );
}
