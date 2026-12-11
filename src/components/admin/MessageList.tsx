import Link from "next/link";
import { cn } from "@/lib/cn";
import { enquiryLabels } from "@/lib/schemas/contact";
import type { listMessages } from "@/server/services/admin-messages";

type Row = Awaited<ReturnType<typeof listMessages>>[number];

/** The inbox rows, used alone and beside an open message. */
export function MessageList({ rows, open }: { rows: Row[]; open?: string }) {
  if (!rows.length) return <p className="text-body text-ink-2">No messages here.</p>;
  return (
    <ul className="flex flex-col gap-s3">
      {rows.map((m) => (
        <li key={m.id}>
          <Link
            href={`/haseebali1977/messages/${m.id}`}
            aria-current={m.id === open ? "page" : undefined}
            className={cn("flex items-start gap-s3 rounded-card border bg-surface p-s4 shadow-card hover:border-accent", m.id === open ? "border-accent bg-accent-wash" : "border-rule")}
          >
            <span aria-hidden="true" className={cn("mt-s2 size-s2 shrink-0 rounded-chip", m.status === "unread" ? "bg-accent" : "bg-rule")} />
            <span className="min-w-0 flex-1">
              <span className={cn("block wrap-break-word", m.status === "unread" && "font-semibold")}>
                {m.name}
                {m.company ? `, ${m.company}` : ""}
              </span>
              <span className="block text-label text-ink-3">
                {m.enquiryType ? `${enquiryLabels[m.enquiryType]}. ` : ""}
                {m.createdAt.toISOString().slice(0, 10)}
                {m.status === "unread" ? ". Unread" : m.status === "archived" ? ". Archived" : ""}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
