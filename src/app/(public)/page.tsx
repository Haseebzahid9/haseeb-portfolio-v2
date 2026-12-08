import type { Metadata } from "next";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/public/Button";
import { Fragment, type ReactNode } from "react";
import { ActivityList } from "@/components/public/ActivityList";
import { CertificateList } from "@/components/public/CertificateList";
import { ContactSection } from "@/components/public/ContactSection";
import { Currently } from "@/components/public/Currently";
import { EducationList } from "@/components/public/EducationList";
import { ExperienceList } from "@/components/public/ExperienceList";
import { Hero } from "@/components/public/Hero";
import { JsonLd } from "@/components/public/JsonLd";
import { FeaturedProject } from "@/components/public/FeaturedProject";
import { Section } from "@/components/public/Section";
import { SectionRail } from "@/components/public/SectionRail";
import { TechMarquee } from "@/components/public/TechMarquee";
import { ResumeCard } from "@/components/ui/Cards";
import { FileText } from "@phosphor-icons/react/dist/ssr/FileText";
import { monthRange } from "@/lib/format";
import { techSourceFor } from "@/lib/tech-icons";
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
  getResumeMonth,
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
  const [settings, allProjects, experience, education, groups, certificates, resumeMonth] = await Promise.all([
    getSettings(),
    getProjects(),
    getExperience(),
    getEducation(),
    getSkillGroups(),
    getCertifications(),
    getResumeMonth(),
  ]);
  const plates = selectFeatured(mainProjects(allProjects));
  const newestFirst = [...experience].sort((a, b) => b.startMonth.localeCompare(a.startMonth));

  // The bands alternate in whatever order the owner has chosen (Addendum 02 section 5.1).
  const render = ({ key, heading, intro }: HomeSection, position: number): ReactNode => {
    const tone: "paper" | "surface" = position % 2 ? "paper" : "surface";
    const head = { title: heading, intro, tone };
    switch (key) {
      case "projects":
        return (
          <Section id="projects" {...head}>
            <div className="flex flex-col gap-s6">
              {plates.map((project, position) => (
                <Reveal key={project.slug}>
                  <FeaturedProject project={project} number={position + 1} />
                </Reveal>
              ))}
            </div>
            {/* No other project list on the home page (Amendment 1), only the way to all of them. */}
            {allProjects.length ? (
              <p className="mt-s6 text-center">
                <Button variant="outline" href="/projects">
                  View all projects
                </Button>
              </p>
            ) : (
              // The section stays while nothing is published, so the hero button has a target.
              <p className="text-body">No projects are published yet.</p>
            )}
          </Section>
        );
      case "about":
        return (
          <Section id="about" {...head}>
            <p className="text-body-long">
              {settings.identity?.intro ?? <Tbd>A short introduction in your own words</Tbd>}
            </p>
            <p className="mt-s4">
              <TextLink href="/about">More about me</TextLink>
            </p>
            {settings.identity?.activities?.length ? (
              <div className="mt-s6">
                <p className="mb-s3 text-label text-accent">Leadership and activities</p>
                <ActivityList items={settings.identity.activities} />
              </div>
            ) : null}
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

  const sections = homeSections(settings);
  // Brand logos only: concept icons would make the strip read as a list of words.
  const marquee = [...new Set(groups.flatMap((group) => group.skills.map((skill) => skill.name)))].filter(
    (name) => !("concept" in techSourceFor(name)),
  );
  const rail = [
    { id: "top", label: "Top" },
    ...sections.map((section) => ({ id: section.key === "currently" ? "now" : section.key, label: section.heading })),
    { id: "contact", label: "Contact" },
  ];

  return (
    <div>
      <JsonLd data={{ "@context": "https://schema.org", ...personLd(settings) }} />
      <Hero
        settings={settings}
        recent={newestFirst[0]}
        counts={{
          projects: allProjects.length,
          internships: experience.filter((entry) => entry.employmentType === "internship").length,
          technologies: groups.reduce((total, group) => total + group.skills.length, 0),
          certificates: certificates.length,
        }}
      />
      <TechMarquee names={marquee} />
      {sections.map((section, position) => (
        <Reveal key={section.key}>
          <Fragment>{render(section, position)}</Fragment>
        </Reveal>
      ))}
      {resumeMonth ? (
        <section id="resume-card" aria-label="Resume" className="container-page py-s8 lg:py-s9">
          <Reveal>
            <ResumeCard
              updated={`Last updated ${monthRange(resumeMonth, null, false)}`}
              preview={
                <div aria-hidden="true" className="grid aspect-[3/4] place-items-center text-accent-strong">
                  <FileText size={64} />
                </div>
              }
              actions={
                <>
                  <Button href="/resume">View</Button>
                  <Button variant="outline" href="/resume/download" download>
                    Download
                  </Button>
                </>
              }
            />
          </Reveal>
        </section>
      ) : null}
      <ContactSection settings={settings} headingLevel="h2" />
      <SectionRail items={rail} />
    </div>
  );
}
