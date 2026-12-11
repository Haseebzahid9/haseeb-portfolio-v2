import { FilterPills } from "@/components/admin/FilterPills";
import { MessageList } from "@/components/admin/MessageList";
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
      <div className="mt-s5">
        <FilterPills
          label="Filter messages"
          items={filters.map((f) => ({ href: f.value === "all" ? "/haseebali1977/messages" : `/haseebali1977/messages?status=${f.value}`, label: f.label, active: f.value === active }))}
        />
      </div>
      <div className="mt-s5 max-w-3xl">
        <MessageList rows={rows} />
      </div>
    </>
  );
}
