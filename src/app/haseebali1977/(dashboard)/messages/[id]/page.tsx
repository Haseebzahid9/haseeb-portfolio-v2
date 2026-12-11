import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { MessageList } from "@/components/admin/MessageList";
import { RowActions } from "@/components/admin/RowActions";
import { SpecBlock } from "@/components/public/SpecBlock";
import { enquiryLabels } from "@/lib/schemas/contact";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { NotFoundError } from "@/server/errors";
import { listMessages, readMessage } from "@/server/services/admin-messages";

export const metadata = { title: "Message" };
export const instant = false;

/** One message (FR-081). Opening it marks it read. */
export default async function MessagePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const message = await readMessage(getDb(), id.data).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });
  const url = `/api/v1/admin/messages/${message.id}`;
  const rows = await listMessages(getDb(), "all");
  return (
    <div className="grid items-start gap-s6 xl:grid-cols-12">
      {/* On wide screens the inbox stays beside the open message. */}
      <div className="hidden xl:col-span-5 xl:block">
        <MessageList rows={rows} open={message.id} />
      </div>
      <article className="min-w-0 rounded-card border border-rule bg-surface p-s5 shadow-card xl:col-span-7">
      <p className="text-small">
        <Link href="/haseebali1977/messages" className="text-link">
          Messages
        </Link>
      </p>
      <h1 className="mt-s3 text-title wrap-break-word">{message.name}</h1>
      <SpecBlock
        className="mt-s5"
        items={[
          { term: "Email", value: <a className="text-link" href={`mailto:${message.email}`}>{message.email}</a> },
          { term: "Type", value: message.enquiryType ? enquiryLabels[message.enquiryType] : "Not stated" },
          { term: "Company", value: message.company ?? "Not stated" },
          { term: "Received", numeric: true, value: message.createdAt.toISOString().slice(0, 16).replace("T", " ") },
          { term: "Email notice", value: message.notificationStatus },
        ]}
      />
      <p className="mt-s6 max-w-reading whitespace-pre-wrap text-body-long">{message.body}</p>
      <div className="mt-s6">
        <RowActions
          actions={[
            { label: "Mark unread", url, method: "PATCH", body: { status: "unread" } },
            message.status === "archived"
              ? { label: "Unarchive", url, method: "PATCH", body: { status: "read" } }
              : { label: "Archive", url, method: "PATCH", body: { status: "archived" }, after: "/haseebali1977/messages" },
            { label: message.keep ? "Allow auto-delete" : "Keep", url, method: "PATCH", body: { keep: !message.keep } },
            { label: "Delete", url, method: "DELETE", confirm: "Delete this message for good?", after: "/haseebali1977/messages", variant: "danger" },
          ]}
        />
      </div>
      </article>
    </div>
  );
}
