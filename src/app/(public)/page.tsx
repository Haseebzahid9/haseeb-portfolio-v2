import type { Metadata } from "next";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { CertificateList } from "@/components/public/CertificateList";
import { ContactSection } from "@/components/public/ContactSection";
import { Currently } from "@/components/public/Currently";
import { EducationList } from "@/components/public/EducationList";
import { ExperienceList } from "@/components/public/ExperienceList";
import { Hero } from "@/components/public/Hero";
import { JsonLd } from "@/components/public/JsonLd";
import { ProjectIndex } from "@/components/public/ProjectIndex";
import { ProjectPlate } from "@/components/public/ProjectPlate";
import { Section } from "@/components/public/Section";
import { Tbd } from "@/components/public/Tbd";
import { TechnologyList } from "@/components/public/TechnologyList";
import { TextLink } from "@/components/public/TextLink";
import { homeSections, type HomeSection } from "@/lib/layout-content";
import { mainProjects, projectIndex, selectFeatured } from "@/lib/projects";
import { pageMetadata } from "@/lib/seo";
import { personLd } from "@/lib/structured-data";
import {
  getCertifications,
  getEducation,
  getExperience,
  getProjects,
  getSettings,
  getSkillGroups,
} from "@/server/content";

export const metadata: Metadata = pageMetadata({
  title: "Haseeb Raza, software developer",
  description:
    "Computer science student at FAST-NUCES and full-stack developer based in Lahore. Case studies, experience and contact.",
  path: "/",
  type: "profile",
});

/**
 * Home (Addendum 01 section 3): the hero stays first and contact last; the sections between follow the
 * owner's order and visibility (FR-113 to FR-121).
 */
export default async function HomePage() {
  const [settings, allProjects, experience, education, groups, certificates] = await Promise.all([
    getSettings(),
    getProjects(),
    getExperience(),
    getEducation(),
    getSkillGroups(),
    getCertifications(),
  ]);
  const plates = selectFeatured(mainProjects(allProjects));
  const index = projectIndex(allProjects, plates);
  const newestFirst = [...experience].sort((a, b) => b.startMonth.localeCompare(a.startMonth));

  // The bands alternate in whatever order the owner has chosen (Addendum 02 section 5.1).
  const render = ({ key, heading, intro }: HomeSection, position: number): ReactNode => {
    const tone: "paper" | "surface" = position % 2 ? "paper" : "surface";
    const head = { title: heading, intro, tone };
    switch (key) {
      case "projects":
        return (
          <Section
            id="projects"
            {...head}
            action={
              allProjects.length ? (
                <Link href="/projects" className="text-link text-small">
                  All projects ({allProjects.length})
                </Link>
              ) : null
            }
          >
            {plates.map((project, position) => (
              <ProjectPlate key={project.slug} project={project} number={position + 1} />
            ))}
            {index.length ? <ProjectIndex projects={index} start={plates.length + 1} /> : null}
            {/* The section stays while nothing is published, so "View projects" has a target. */}
            {allProjects.length ? null : <p className="text-body">No projects are published yet.</p>}
          </Section>
        );
      case "about":
        return (
          <Section id="about" {...head} layout="side">
            <p className="text-body-long">
              {settings.identity?.intro ?? <Tbd>A short introduction in your own words</Tbd>}
            </p>
            <p className="mt-s4">
              <TextLink href="/about">More about me</TextLink>
            </p>
          </Section>
        );
      case "experience":
        return (
          <Section id="experience" {...head}>
            <ExperienceList entries={newestFirst} />
          </Section>
        );
      case "education":
        return (
          <Section id="education" {...head}>
            <EducationList entries={education} />
          </Section>
        );
      case "technologies":
        return (
          <Section id="technologies" {...head}>
            <TechnologyList groups={groups} />
          </Section>
        );
      case "certificates":
        return (
          <Section id="certificates" {...head}>
            <CertificateList items={certificates} />
          </Section>
        );
      case "currently":
        return <Currently currently={settings.currently} {...head} />;
    }
  };

  return (
    <div>
      <JsonLd data={{ "@context": "https://schema.org", ...personLd(settings) }} />
      <Hero
        settings={settings}
        counts={{
          projects: allProjects.length,
          internships: experience.filter((entry) => entry.employmentType === "internship").length,
          technologies: groups.reduce((total, group) => total + group.skills.length, 0),
          certificates: certificates.length,
        }}
      />
      {homeSections(settings).map((section, position) => (
        <Fragment key={section.key}>{render(section, position)}</Fragment>
      ))}
      <ContactSection settings={settings} headingLevel="h2" />
    </div>
  );
}
