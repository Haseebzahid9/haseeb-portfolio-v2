import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { ProjectEditor } from "@/components/admin/ProjectEditor";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { NotFoundError } from "@/server/errors";
import { getAdminProject, listSkillsByCategory } from "@/server/services/admin-projects";
import { listMedia } from "@/server/services/media";

export const metadata = { title: "Edit project" };
export const instant = false;

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const db = getDb();
  const [project, skillGroups, media] = await Promise.all([
    getAdminProject(db, id.data).catch((error) => {
      if (error instanceof NotFoundError) notFound();
      throw error;
    }),
    listSkillsByCategory(db),
    listMedia(db, id.data),
  ]);
  return (
    <>
      <p className="text-small">
        <Link href="/haseebali1977/projects" className="text-link">
          Projects
        </Link>
      </p>
      <h1 className="mt-s3 text-title wrap-break-word">{project.title}</h1>
      <p className="mt-s2 text-small text-ink-2">
        {project.publication === "published" ? (
          <Link href={`/projects/${project.slug}`} className="text-link">
            View public page
          </Link>
        ) : (
          "Draft. Publish it from the projects list."
        )}
      </p>
      <div className="mt-s6">
        <ProjectEditor
          skillGroups={skillGroups}
          project={{
            id: project.id,
            updatedAt: project.updatedAt.toISOString(),
            slug: project.slug,
            title: project.title,
            summary: project.summary,
            category: project.category,
            status: project.status,
            role: project.role,
            teamSize: project.teamSize,
            periodStart: project.periodStart,
            periodEnd: project.periodEnd,
            isOngoing: project.isOngoing,
            repoUrl: project.repoUrl,
            demoUrl: project.demoUrl,
            linksNote: project.linksNote,
            seoTitle: project.seoTitle,
            seoDescription: project.seoDescription,
            publication: project.publication,
            sections: project.sections.map((s) => ({ type: s.type, heading: s.heading, bodyMd: s.bodyMd, isVisible: s.isVisible })),
            skillIds: project.skillIds,
            coverMediaId: project.coverMediaId,
            media: media.map((m) => ({
              id: m.id,
              kind: m.kind,
              storageBase: m.storageBase,
              width: m.width,
              height: m.height,
              alt: m.alt,
              isDecorative: m.isDecorative,
              caption: m.caption,
              longDescription: m.longDescription,
              annotations: m.annotations as never,
            })),
          }}
        />
      </div>
    </>
  );
}
