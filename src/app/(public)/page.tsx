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
import { ProjectEntry } from "@/components/public/ProjectEntry";
import { Section } from "@/components/public/Section";
import { Tbd } from "@/components/public/Tbd";
import { TechnologyList } from "@/components/public/TechnologyList";
import { TextLink } from "@/components/public/TextLink";
import { homeSections, type HomeSection } from "@/lib/layout-content";
import { mainProjects, selectFeatured } from "@/lib/projects";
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
  const featured = selectFeatured(mainProjects(allProjects));
  const newestFirst = [...experience].sort((a, b) => b.startMonth.localeCompare(a.startMonth));

  const render = ({ key, heading, intro }: HomeSection): ReactNode => {
    const head = { title: heading, intro };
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
            {featured.length ? (
              <ul>
                {featured.map((project, index) => (
                  <li key={project.slug} className="border-t border-rule py-s6">
                    <ProjectEntry project={project} layout={index === 0 ? "lead" : "row"} headingLevel="h3" />
                  </li>
                ))}
              </ul>
            ) : (
              // Marked rather than omitted, so "View projects" has a target until a project is published.
              <p className="text-body">
                <Tbd>No project is published yet</Tbd>
              </p>
            )}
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
    <div className="pb-s8 lg:pb-s9">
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
      {homeSections(settings).map((section) => (
        <Fragment key={section.key}>{render(section)}</Fragment>
      ))}
      <div className="container-page py-s8 lg:py-s9">
        <hr className="border-rule" />
      </div>
      <ContactSection settings={settings} headingLevel="h2" />
    </div>
  );
}
