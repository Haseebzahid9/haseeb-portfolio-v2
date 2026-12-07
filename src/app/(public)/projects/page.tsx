import type { Metadata } from "next";
import Link from "next/link";
import { CompactPlate } from "@/components/public/CompactPlate";
import { ProjectExplorer } from "@/components/public/ProjectExplorer";
import { Section } from "@/components/public/Section";
import { Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import { JsonLd } from "@/components/public/JsonLd";
import { facetsOf, filterOptions } from "@/lib/project-filters";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { mainProjects, otherWork } from "@/lib/projects";
import { getProjects } from "@/server/content";

// Default description proposed in UI_UX 9.1.
const description = "Projects from internships, coursework and my own time, with notes on how they were built.";

export const metadata: Metadata = pageMetadata({ title: "Projects by Haseeb Raza", description, path: "/projects" });

/** Published projects with URL-synced filters, then smaller work as a plain list (FR-013, FR-014). */
export default async function ProjectsPage() {
  const all = await getProjects();
  const projects = mainProjects(all);
  const smaller = otherWork(all);
  return (
    <div className="pb-s8 lg:pb-s9">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: absoluteUrl(`/projects/${project.slug}`),
            name: project.title,
          })),
        }}
      />
      <div className="container-page pt-s7 md:pt-s9">
        <h1 className="text-title">Projects</h1>
        <p className="mt-s5 max-w-reading text-lead text-ink-2">{description}</p>
        <div className="mt-s7">
          {projects.length ? (
            <ProjectExplorer
              options={filterOptions(projects)}
              items={projects.map((project) => ({
                slug: project.slug,
                facets: facetsOf(project),
                entry: <CompactPlate project={project} headingLevel="h2" />,
              }))}
            />
          ) : (
            <p>
              <Tbd>No project is published yet</Tbd>
            </p>
          )}
        </div>
      </div>
      {smaller.length ? (
        <Section id="other-work" title="Other work">
          <ul>
            {smaller.map((project) => (
              <li key={project.slug} data-sheet-origin className="grid gap-s2 border-t border-rule py-s4 lg:grid-cols-12 lg:gap-x-s5">
                <h3 className="text-body font-semibold wrap-break-word lg:col-span-3">
                  <Link href={`/projects/${project.slug}`} scroll={false} className="underline-offset-4 hover:underline">
                    {project.title}
                  </Link>
                </h3>
                <p className="text-body lg:col-span-5">{project.otherWorkLine ?? project.summary}</p>
                <p className="tabular text-small text-ink-2 lg:col-span-2">
                  {[project.technologies[0]?.name, project.periodStart?.slice(0, 4)].filter(Boolean).join(", ")}
                </p>
                {project.repoUrl ? (
                  <p className="text-small lg:col-span-2">
                    <TextLink href={project.repoUrl} external>
                      Repository<span className="sr-only">: {project.title}</span>
                    </TextLink>
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}
