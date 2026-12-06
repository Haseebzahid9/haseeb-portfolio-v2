import Link from "next/link";
import { enquiryLabels } from "@/lib/schemas/contact";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listMessages, type MessageStatusFilter } from "@/server/services/admin-messages";

export const metadata = { title: "Messages" };
export const instant = false;

const filters: { value: MessageStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
  { value: "archived", label: "Archived" },
];

/** Inbox (FR-079, FR-080). */
export default async function MessagesPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdminPage();
  const { status } = await searchParams;
  const active = filters.find((f) => f.value === status)?.value ?? "all";
  const rows = await listMessages(getDb(), active);
  return (
    <>
      <h1 className="text-title">Messages</h1>
      <nav aria-label="Filter messages" className="mt-s5 flex gap-s4 text-small">
        {filters.map((f) => (
          <Link
            key={f.value}
            href={f.value === "all" ? "/admin/messages" : `/admin/messages?status=${f.value}`}
            aria-current={f.value === active ? "page" : undefined}
            className={f.value === active ? "font-medium underline underline-offset-4" : "text-link"}
          >
            {f.label}
          </Link>
        ))}
      </nav>
      {rows.length ? (
        <ul className="mt-s5 max-w-3xl divide-y divide-rule border-y border-rule">
          {rows.map((m) => (
            <li key={m.id}>
              <Link href={`/admin/messages/${m.id}`} className="flex flex-wrap items-baseline justify-between gap-x-s5 gap-y-s1 py-s3">
                <span className={m.status === "unread" ? "font-semibold" : ""}>
                  {m.name}
                  {m.company ? `, ${m.company}` : ""}
                </span>
                <span className="text-small text-ink-2">
                  {m.enquiryType ? `${enquiryLabels[m.enquiryType]}. ` : ""}
                  {m.createdAt.toISOString().slice(0, 10)}
                  {m.status === "unread" ? ". Unread" : m.status === "archived" ? ". Archived" : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-s5 text-body text-ink-2">No messages here.</p>
      )}
    </>
  );
}
