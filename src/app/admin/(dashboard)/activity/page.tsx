import { ReportTable } from "@/components/admin/visitors/ReportTable";
import { describeActivity } from "@/lib/activity";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listActivity } from "@/server/services/activity";

export const metadata = { title: "Activity" };
export const instant = false;

/** The last 200 changes and sign-ins (owner request, 7 Dec 2026). */
export default async function ActivityPage() {
  await requireAdminPage();
  const rows = await listActivity(getDb(), 200);
  return (
    <>
      <h1 className="text-title">Activity</h1>
      <p className="mt-s2 max-w-reading text-small text-ink-2">
        Changes made in this admin, sign-ins and failed sign-ins. Kept for 13 months. Times are in UTC.
      </p>
      <div className="mt-s6 max-w-3xl">
        <ReportTable
          id="log-heading"
          title="Latest 200"
          empty="Nothing recorded yet."
          columns={[{ label: "What happened" }, { label: "When", numeric: true }]}
          rows={rows.map((row) => [
            describeActivity(row.action, row.target),
            row.createdAt.toISOString().slice(0, 16).replace("T", " "),
          ])}
        />
      </div>
    </>
  );
}
