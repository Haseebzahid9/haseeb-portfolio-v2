import type { Metadata } from "next";
import { ProjectEntry } from "@/components/public/ProjectEntry";
import { Tbd } from "@/components/public/Tbd";
import { WorkExplorer } from "@/components/public/WorkExplorer";
import { facetsOf, filterOptions } from "@/lib/work-filters";
import { getProjects } from "@/server/content";

// Default description proposed in UI_UX 9.1.
const description = "Projects from internships, coursework and my own time, with notes on how they were built.";

export const metadata: Metadata = { title: "Work", description };

/** All published projects with URL-synced filters (FR-013, FR-014, UI_UX 9.1). */
export default async function WorkPage() {
  const projects = await getProjects();
  return (
    <div className="container-page pt-s7 pb-s8 md:pt-s9 lg:pb-s9">
      <h1 className="text-title">Work</h1>
      <p className="mt-s5 max-w-reading text-lead text-ink-2">{description}</p>
      <div className="mt-s7">
        {projects.length ? (
          <WorkExplorer
            options={filterOptions(projects)}
            items={projects.map((project) => ({
              slug: project.slug,
              facets: facetsOf(project),
              entry: <ProjectEntry project={project} layout="compact" headingLevel="h2" />,
            }))}
          />
        ) : (
          <p>
            <Tbd>No project is published yet</Tbd>
          </p>
        )}
      </div>
    </div>
  );
}
