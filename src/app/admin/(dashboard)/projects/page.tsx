import Link from "next/link";
import { EditPill } from "@/components/admin/EditCard";
import { NewProjectForm } from "@/components/admin/NewProjectForm";
import { RowActions } from "@/components/admin/RowActions";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listAdminProjects } from "@/server/services/projects";

export const metadata = { title: "Projects" };
export const instant = false;

/** Every project in every state, with publish and unpublish (FR-059, FR-066). */
export default async function AdminProjectsPage() {
  await requireAdminPage();
  const rows = await listAdminProjects(getDb());
  return (
    <>
      <h1 className="text-title">Projects</h1>
      <div className="mt-s5">
        <NewProjectForm />
      </div>
      <ul className="mt-s6 flex max-w-3xl flex-col gap-s3">
        {rows.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-s4 rounded-card border border-rule bg-surface p-s4 shadow-card hover:border-accent">
            <div className="min-w-0">
              <p className="font-medium wrap-break-word">
                <Link href={`/admin/projects/${p.id}`} className="text-link">
                  {p.title}
                </Link>
              </p>
              <p className="text-small text-ink-2">
                {p.publication === "published" ? "Published" : p.publication === "draft" ? "Draft" : "Archived"}
                {p.isFeatured ? ", featured" : ""}.{" "}
                {p.publication === "published" ? (
                  <Link href={`/projects/${p.slug}`} className="text-link">
                    View page
                  </Link>
                ) : null}
              </p>
            </div>
            <Link href={`/admin/projects/${p.id}`} className="ml-auto rounded-button">
              <EditPill />
              <span className="sr-only">Edit {p.title}</span>
            </Link>
            <RowActions
              actions={[
                p.publication === "published"
                  ? { label: "Unpublish", url: `/api/v1/admin/projects/${p.id}/unpublish`, method: "POST" }
                  : { label: "Publish", url: `/api/v1/admin/projects/${p.id}/publish`, method: "POST", variant: "primary" },
              ]}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
