import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { projects } from "@/server/db/schema";
import { listMessages, unreadCount } from "@/server/services/admin-messages";

export const metadata = { title: "Dashboard" };
export const instant = false;

/** Dashboard panels (FR-079 and Content health arrive with the editors). Checks access itself as well as the layout (SEC-02). */
export default async function DashboardPage() {
  await requireAdminPage();
  const db = getDb();
  const [unread, latest, drafts] = await Promise.all([
    unreadCount(db),
    listMessages(db, "unread", 5),
    db.select({ id: projects.id, title: projects.title }).from(projects).where(eq(projects.publication, "draft")).orderBy(desc(projects.updatedAt)).limit(5),
  ]);
  return (
    <>
      <h1 className="text-title">Dashboard</h1>
      <div className="mt-s6 grid max-w-4xl gap-s7 md:grid-cols-2">
        <section aria-labelledby="unread-heading">
          <h2 id="unread-heading" className="text-subheading">
            Unread messages ({unread})
          </h2>
          {latest.length ? (
            <ul className="mt-s3 flex flex-col gap-s2">
              {latest.map((m) => (
                <li key={m.id}>
                  <Link href={`/admin/messages/${m.id}`} className="text-link">
                    {m.name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-s3 text-body text-ink-2">Nothing unread.</p>
          )}
        </section>
        <section aria-labelledby="drafts-heading">
          <h2 id="drafts-heading" className="text-subheading">
            Drafts ({drafts.length})
          </h2>
          {drafts.length ? (
            <ul className="mt-s3 flex flex-col gap-s2">
              {drafts.map((p) => (
                <li key={p.id}>
                  <Link href="/admin/projects" className="text-link">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-s3 text-body text-ink-2">No drafts.</p>
          )}
        </section>
      </div>
    </>
  );
}
