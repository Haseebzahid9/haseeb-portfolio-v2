import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DemoVideo } from "@/components/public/DemoVideo";
import { CaseStudyBody, MediaFigure, MediaImage, sectionAnchor, sectionTitle } from "@/components/public/CaseStudyBody";
import { ScreenshotPager } from "@/components/public/ScreenshotPager";
import { CompactPlate } from "@/components/public/CompactPlate";
import { ContentsNav } from "@/components/public/ContentsNav";
import { Section } from "@/components/public/Section";
import { SpecBlock } from "@/components/public/SpecBlock";
import { StatusMarker } from "@/components/public/StatusMarker";
import { fact, Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import { JsonLd } from "@/components/public/JsonLd";
import { tbd, yearRange } from "@/lib/format";
import { frameAddress, imageUrl } from "@/lib/media";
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
  const screenshots = project.media.filter((m) => m.kind === "fullpage_screenshot");
  const video = project.media.find((m) => m.kind === "demo_video");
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
              { term: "Role", value: fact(project.role ?? tbd("Role")) },
              { term: "Team", value: fact(team) },
              { term: "Category", value: categoryLabels[project.category] ?? project.category },
              { term: "Period", numeric: true, value: fact(period) },
              { term: "Stack", value: fact(stack || tbd("Stack")) },
              {
                term: "Status",
                value: project.status ? <StatusMarker status={project.status} /> : null,
              },
            ]}
          />
        </div>
      </header>

      <div className="container-page mt-s7 lg:mt-s8">
        {screenshots.length ? (
          <ScreenshotPager
            title={project.title}
            address={frameAddress(project)}
            pages={screenshots.map((shot, index) => ({
              id: shot.id,
              caption: shot.caption ?? `Page ${index + 1}`,
              image: <MediaImage asset={shot} sizes="(min-width: 1240px) 1160px, 100vw" priority={index === 0} />,
            }))}
          />
        ) : cover ? (
          <MediaFigure asset={cover} priority />
        ) : (
          <p>
            <Tbd>Cover screenshot or diagram</Tbd>
          </p>
        )}
      </div>

      {video ? (
        <div className="container-page pt-s7">
          <DemoVideo asset={video} project={project.slug} />
        </div>
      ) : null}

      {project.sections.length ? (
        <div className="container-page grid gap-s7 pt-s8 lg:grid-cols-12 lg:gap-x-s5 lg:pt-s9">
          {project.sections.length >= 2 ? (
            <ContentsNav
              className="lg:col-span-3"
              items={project.sections.map((section) => ({ id: sectionAnchor(section), title: sectionTitle(section) }))}
            />
          ) : null}
          <div className={project.sections.length >= 2 ? "min-w-0 lg:col-span-9" : "min-w-0 lg:col-span-10 lg:col-start-2"}>
            <CaseStudyBody project={project} flush />
          </div>
        </div>
      ) : null}

      {project.related.length ? (
        <Section id="related" title="Related work">
          <div className="grid gap-s7 lg:grid-cols-2 lg:gap-x-s5">
            {project.related.map((related) => (
              <CompactPlate key={related.slug} project={related} headingLevel="h3" />
            ))}
          </div>
        </Section>
      ) : null}

      <nav aria-label="More projects" className="container-page py-s8 lg:py-s9">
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
    // A full screen tall, so the footer stays below the fold until the case study replaces it (no layout shift).
    <Suspense fallback={<div className="container-page min-h-dvh pt-s9" aria-busy="true" />}>
      <CaseStudy params={params} />
    </Suspense>
  );
}
