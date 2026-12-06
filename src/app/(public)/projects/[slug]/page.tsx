import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CaseStudyBody, MediaFigure, sectionAnchor, sectionTitle } from "@/components/public/CaseStudyBody";
import { ProjectEntry } from "@/components/public/ProjectEntry";
import { Section } from "@/components/public/Section";
import { SpecBlock } from "@/components/public/SpecBlock";
import { StatusMarker } from "@/components/public/StatusMarker";
import { Fact, Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import { JsonLd } from "@/components/public/JsonLd";
import { tbd, yearRange } from "@/lib/format";
import { imageUrl } from "@/lib/media";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { categoryLabels } from "@/lib/projects";
import { getProject, getSettings } from "@/server/content";

/** Cuts at the last whole word that fits. */
const shorten = (text: string, max: number) =>
  text.length <= max ? text : text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[,.;:]$/, "");

/** Case studies are rendered on demand and cached by tag, so the list of slugs never has to be known at build. */
async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProject(slug), getSettings()]);
  if (!project) notFound();

  const team = project.teamSize === null ? tbd("Team") : project.teamSize === 1 ? "Solo" : `Team of ${project.teamSize}`;
  const period = yearRange(project.periodStart, project.periodEnd, project.isOngoing) ?? tbd("Period");
  const stack = project.technologies.map((t) => t.name).join(", ");
  const cover = project.cover ?? project.media.find((m) => m.kind === "cover" || m.kind === "diagram") ?? null;
  const links = [
    ...(project.repoUrl ? [{ label: "Repository", url: project.repoUrl }] : []),
    ...(project.demoUrl ? [{ label: "Live demo", url: project.demoUrl }] : []),
    ...project.links,
  ];
  const email = settings.contact?.publicEmail;

  const url = absoluteUrl(`/projects/${project.slug}`);
  const author = { "@type": "Person", "@id": `${absoluteUrl("/")}#person`, name: settings.identity?.displayName ?? "Haseeb Raza" };
  return (
    <article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              // FR-095: source code when the repository is public, otherwise a creative work.
              "@type": project.repoUrl ? "SoftwareSourceCode" : "CreativeWork",
              name: project.title,
              url,
              ...(project.summary ? { description: project.summary } : {}),
              ...(project.repoUrl ? { codeRepository: project.repoUrl } : {}),
              ...(project.technologies.length ? { keywords: project.technologies.map((t) => t.name).join(", ") } : {}),
              author,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Projects", item: absoluteUrl("/projects") },
                { "@type": "ListItem", position: 2, name: project.title, item: url },
              ],
            },
          ],
        }}
      />
      <header className="container-page pt-s7 md:pt-s9">
        <nav aria-label="Breadcrumb" className="text-small text-ink-2">
          <ol className="flex flex-wrap gap-x-s2">
            <li>
              <Link href="/projects" className="text-link">
                Projects
              </Link>
              <span aria-hidden="true"> /</span>
            </li>
            <li aria-current="page" className="wrap-break-word">
              {project.title}
            </li>
          </ol>
        </nav>
        <div className="mt-s5 grid gap-s6 lg:grid-cols-12 lg:gap-x-s5">
          <div className="flex min-w-0 flex-col gap-s5 lg:col-span-8">
            <h1 className="text-title wrap-break-word">{project.title}</h1>
            <p className="max-w-reading text-lead text-ink-2">
              {project.summary ?? <Tbd>One line about this project</Tbd>}
            </p>
            {links.length ? (
              <p className="flex flex-wrap gap-x-s5 gap-y-s2 text-body">
                {links.map((link) => (
                  <TextLink key={link.url} href={link.url} external>
                    {link.label}
                  </TextLink>
                ))}
              </p>
            ) : project.linksNote ? (
              <p className="text-small text-ink-2">{project.linksNote}</p>
            ) : null}
          </div>
          <SpecBlock
            className="lg:col-span-4 lg:self-end"
            items={[
              { term: "Role", value: <Fact value={project.role ?? tbd("Role")} /> },
              { term: "Team", value: <Fact value={team} /> },
              { term: "Category", value: categoryLabels[project.category] ?? project.category },
              { term: "Period", numeric: true, value: <Fact value={period} /> },
              { term: "Stack", value: <Fact value={stack || tbd("Stack")} /> },
              {
                term: "Status",
                value: project.status ? <StatusMarker status={project.status} /> : <Fact value={tbd("Status")} />,
              },
            ]}
          />
        </div>
      </header>

      <div className="container-page mt-s7 lg:mt-s8">
        {cover ? (
          <MediaFigure asset={cover} priority />
        ) : (
          <p>
            <Tbd>Cover screenshot or diagram</Tbd>
          </p>
        )}
      </div>

      {project.sections.length >= 5 ? (
        <nav aria-label="In this case study" className="container-page mt-s7">
          <p className="text-label font-medium text-ink-3">In this case study</p>
          <ol className="mt-s2 flex flex-wrap gap-x-s5 gap-y-s2 text-small">
            {project.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${sectionAnchor(section)}`} className="text-link">
                  {sectionTitle(section)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}

      <div className="container-page pt-s8 lg:pt-s9">
        {project.sections.length ? (
          <CaseStudyBody project={project} />
        ) : (
          <p>
            <Tbd>Case study sections have not been written yet</Tbd>
          </p>
        )}
      </div>

      {project.related.length ? (
        <Section id="related" title="Related work">
          <div className="flex flex-col gap-s7">
            {project.related.map((related) => (
              <ProjectEntry key={related.slug} project={related} layout="compact" headingLevel="h3" />
            ))}
          </div>
        </Section>
      ) : null}

      <nav aria-label="More projects" className="container-page pt-s8 lg:pt-s9">
        <div className="flex flex-wrap justify-between gap-s5 border-t border-rule pt-s5 text-body">
          {project.previous ? (
            <Link href={`/projects/${project.previous.slug}`} className="text-link">
              Previous: {project.previous.title}
            </Link>
          ) : (
            <span />
          )}
          {project.next ? (
            <Link href={`/projects/${project.next.slug}`} className="text-link">
              Next: {project.next.title}
            </Link>
          ) : null}
        </div>
        <p className="mt-s6 max-w-reading text-body text-ink-2">
          Questions about this project?{" "}
          {email ? (
            <TextLink href={`mailto:${email}`}>Email me</TextLink>
          ) : (
            <TextLink href="/contact">Get in touch</TextLink>
          )}
          .
        </p>
      </nav>
    </article>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  const og = project.ogMedia ?? null;
  return pageMetadata({
    // FR-093: at most 60 characters, cut at a word.
    title: shorten(
      project.seoTitle ??
        (project.title.length + 29 <= 60 ? `${project.title}, case study by Haseeb Raza` : project.title),
      60,
    ),
    description: project.seoDescription ?? project.summary ?? `A case study of ${project.title}.`,
    path: `/projects/${project.slug}`,
    type: "article",
    images: og
      ? [{ url: imageUrl(og.base, 1280), width: Math.min(og.width, 1280), height: Math.round((og.height * Math.min(og.width, 1280)) / og.width), alt: og.alt ?? project.title }]
      : undefined,
  });
}

export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="container-page pt-s9" aria-busy="true" />}>
      <CaseStudy params={params} />
    </Suspense>
  );
}
