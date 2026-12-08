import { PencilSimple } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import Link from "next/link";
import type { ReactNode } from "react";
import { CardShell, IconCircle } from "@/components/ui/Cards";

/** The visible sign that something opens for editing. Decorative: the link or button around it carries the name. */
export function EditPill({ label = "Edit" }: { label?: string }) {
  return (
    <span aria-hidden="true" className="inline-flex min-h-target-fine shrink-0 items-center gap-s2 rounded-button bg-accent px-s4 text-label font-medium text-on-accent">
      <PencilSimple size={16} />
      {label}
    </span>
  );
}

/** A whole card that opens an editor: icon, what it is, and an Edit button, with the link stretched over it all. */
export function EditCard({ href, icon, title, description, status }: { href: string; icon: ReactNode; title: string; description: string; status?: ReactNode }) {
  return (
    <CardShell className="h-full w-full">
      <div className="flex items-start gap-s4">
        <IconCircle>{icon}</IconCircle>
        <div className="min-w-0 flex-1">
          <h2 className="text-body font-semibold wrap-break-word">
            <Link href={href} className="after:absolute after:inset-0 after:z-10">
              {title}
            </Link>
          </h2>
          <p className="mt-s1 text-small text-ink-2">{description}</p>
        </div>
      </div>
      <div className="mt-auto flex items-center justify-between gap-s3 border-t border-rule pt-s3">
        <span className="text-label text-ink-3">{status}</span>
        <EditPill />
      </div>
    </CardShell>
  );
}
