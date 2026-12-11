import { PencilSimple } from "@phosphor-icons/react/dist/ssr/PencilSimple";
import Link from "next/link";
import { RowActions } from "@/components/admin/RowActions";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { reviewList } from "@/server/services/admin-review";

export const metadata = { title: "Needs review" };
export const instant = false;

/** Every item that is still a draft to confirm, and the toggle for each (Addendum 02 sections 8 and 9). */
export default async function ReviewPage({ searchParams }: PageProps<"/haseebali1977/review">) {
  await requireAdminPage();
  const all = (await searchParams).show === "all";
  const groups = (await reviewList(getDb()))
    .map((group) => ({ ...group, items: all ? group.items : group.items.filter((item) => item.needsReview) }))
    .filter((group) => group.items.length);
  return (
    <>
      <h1 className="text-title">Needs review</h1>
      <p className="mt-s3 max-w-reading text-body text-ink-2">
        Check each item is true before marking it reviewed. Open it to correct anything first.
      </p>
      <p className="mt-s3 text-small">
        <Link href={all ? "/haseebali1977/review" : "/haseebali1977/review?show=all"} className="text-link">
          {all ? "Show only what needs review" : "Show every item"}
        </Link>
      </p>
      {groups.length ? (
        groups.map((group) => (
          <section key={group.area} aria-labelledby={`${group.area}-heading`} className="mt-s7 max-w-reading">
            <h2 id={`${group.area}-heading`} className="text-subheading">
              {group.label}
            </h2>
            <ul className="mt-s3 divide-y divide-rule rounded-card border border-rule bg-surface px-s4 shadow-card">
              {group.items.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-s3 py-s2">
                  <Link href={item.href} className="text-link inline-flex min-h-target min-w-0 items-center gap-s2 wrap-break-word">
                    <PencilSimple size={16} aria-hidden="true" />
                    {item.name}
                  </Link>
                  <RowActions
                    actions={[
                      {
                        label: item.needsReview ? "Mark reviewed" : "Mark for review",
                        url: "/api/v1/admin/review",
                        method: "POST",
                        body: { area: group.area, id: item.id, needsReview: !item.needsReview },
                      },
                    ]}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))
      ) : (
        <p className="mt-s6 text-body">Everything has been reviewed.</p>
      )}
    </>
  );
}
