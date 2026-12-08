import type { ReactNode } from "react";
import { Tray } from "@phosphor-icons/react/dist/ssr/Tray";
import { WarningCircle } from "@phosphor-icons/react/dist/ssr/WarningCircle";

function State({ icon, title, children, action, role }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode; role?: "alert" }) {
  return (
    <div role={role} className="flex flex-col items-center gap-s3 rounded-card border border-rule bg-surface p-s7 text-center">
      <span aria-hidden="true" className="inline-grid size-icon place-items-center rounded-chip bg-accent-wash text-accent-strong">
        {icon}
      </span>
      <p className="text-subheading">{title}</p>
      {children ? <p className="max-w-reading text-small text-ink-2">{children}</p> : null}
      {action}
    </div>
  );
}

/** Nothing to show yet: say what would appear here and offer the next step. */
export function EmptyState(props: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <State icon={<Tray size={20} />} {...props} />;
}

/** Something failed: say what happened and how to retry. */
export function ErrorState(props: { title: string; children?: ReactNode; action?: ReactNode }) {
  return <State icon={<WarningCircle size={20} />} role="alert" {...props} />;
}
