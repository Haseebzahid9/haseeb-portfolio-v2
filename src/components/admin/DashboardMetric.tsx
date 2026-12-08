import { useId, type ReactNode } from "react";

export function DashboardMetric({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: ReactNode;
  detail: ReactNode;
  icon: ReactNode;
}) {
  const labelId = useId();

  return (
    <article
      aria-labelledby={labelId}
      className="min-w-0 rounded-admin-card border border-rule bg-surface p-s4 shadow-admin-card"
    >
      <div className="flex items-start justify-between gap-s3">
        <h2 id={labelId} className="min-w-0 text-small text-ink-2">
          {label}
        </h2>
        <span
          aria-hidden="true"
          className="flex size-chip shrink-0 items-center justify-center rounded-chip bg-accent-wash text-accent-strong"
        >
          {icon}
        </span>
      </div>
      <p className="tabular mt-s3 text-metric text-ink">{value}</p>
      <p className="mt-s1 text-small text-ink-3">{detail}</p>
    </article>
  );
}
