import { PencilSimple } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr/ShieldCheck";
import { SignIn } from "@phosphor-icons/react/dist/ssr/SignIn";
import { Trash } from "@phosphor-icons/react/dist/ssr/Trash";
import { UploadSimple } from "@phosphor-icons/react/dist/ssr/UploadSimple";
import { WarningCircle } from "@phosphor-icons/react/dist/ssr/WarningCircle";
import Link from "next/link";
import { itemIdOf, describeActivity, activityKind, type ActivityKind } from "@/lib/activity";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listActivity } from "@/server/services/activity";
import { reviewList } from "@/server/services/admin-review";

export const metadata = { title: "Activity" };
export const instant = false;

const marks: Record<ActivityKind, { icon: typeof Plus; tone: string; label: string }> = {
  signin: { icon: SignIn, tone: "bg-accent-wash text-accent-strong", label: "Sign-in" },
  failed: { icon: WarningCircle, tone: "bg-note-wash text-note", label: "Failed sign-in" },
  security: { icon: ShieldCheck, tone: "bg-note-wash text-note", label: "Account" },
  added: { icon: Plus, tone: "bg-success-wash text-success", label: "Added" },
  uploaded: { icon: UploadSimple, tone: "bg-success-wash text-success", label: "Upload" },
  removed: { icon: Trash, tone: "bg-note-wash text-danger", label: "Removed" },
  edited: { icon: PencilSimple, tone: "bg-sunken text-ink-2", label: "Edit" },
};

const day = (date: Date) => date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const time = (date: Date) => date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

/** The last 200 changes and sign-ins, by day, each naming what was changed (owner request, 8 Dec 2026). */
export default async function ActivityPage() {
  await requireAdminPage();
  const db = getDb();
  const [rows, areas] = await Promise.all([listActivity(db, 200), reviewList(db)]);
  const names = new Map(areas.flatMap((area) => area.items.map((item) => [item.id, item] as const)));
  const days = [...new Set(rows.map((row) => day(row.createdAt)))];
  return (
    <>
      <h1 className="text-title">Activity</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">Changes made in this admin, sign-ins and failed sign-ins. Kept for 13 months. Times are in UTC.</p>
      {rows.length ? (
        days.map((label) => (
          <section key={label} aria-label={label} className="mt-s6 max-w-3xl">
            <h2 className="text-body font-semibold">{label}</h2>
            <ul className="mt-s3 divide-y divide-rule rounded-card border border-rule bg-surface px-s4 shadow-card">
              {rows
                .filter((row) => day(row.createdAt) === label)
                .map((row) => {
                  const mark = marks[activityKind(row.action)];
                  const item = names.get(itemIdOf(row.target) ?? "");
                  return (
                    <li key={row.id} className="flex items-center gap-s4 py-s3">
                      <span aria-hidden="true" className={`inline-grid size-icon shrink-0 place-items-center rounded-chip ${mark.tone}`}>
                        <mark.icon size={18} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-small font-medium wrap-break-word">{describeActivity(row.action, row.target)}</p>
                        <p className="text-label text-ink-3">
                          {mark.label}
                          {item ? (
                            <>
                              :{" "}
                              <Link href={item.href} className="text-link">
                                {item.name}
                              </Link>
                            </>
                          ) : null}
                        </p>
                      </div>
                      <time dateTime={row.createdAt.toISOString()} className="tabular shrink-0 font-mono text-label text-ink-3">
                        {time(row.createdAt)}
                      </time>
                    </li>
                  );
                })}
            </ul>
          </section>
        ))
      ) : (
        <p className="mt-s6 text-body text-ink-2">Nothing recorded yet.</p>
      )}
    </>
  );
}