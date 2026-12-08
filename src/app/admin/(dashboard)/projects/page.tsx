import { NewProjectForm } from "@/components/admin/NewProjectForm";
import { ProjectList } from "@/components/admin/ProjectList";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { listAdminProjects } from "@/server/services/projects";

export const metadata = { title: "Projects" };
export const instant = false;

/** Every project in every state, the home page order, publish and unpublish (FR-059, FR-066, FR-070). */
export default async function AdminProjectsPage() {
  await requireAdminPage();
  const rows = await listAdminProjects(getDb());
  return (
    <>
      <h1 className="text-title">Projects</h1>
      <div className="mt-s5">
        <NewProjectForm />
      </div>
      <ProjectList rows={rows} />
    </>
  );
}