import type { Metadata } from "next";
import { CertificateList } from "@/components/public/CertificateList";
import { Currently } from "@/components/public/Currently";
import { EducationList } from "@/components/public/EducationList";
import { ExperienceList } from "@/components/public/ExperienceList";
import { Section } from "@/components/public/Section";
import { Tbd } from "@/components/public/Tbd";
import { TechnologyList } from "@/components/public/TechnologyList";
import { TextBlocks } from "@/components/public/TextBlocks";
import { JsonLd } from "@/components/public/JsonLd";
import { defaultSectionHeadings } from "@/lib/layout-content";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { personLd } from "@/lib/structured-data";
import { getCertifications, getEducation, getExperience, getSettings, getSkillGroups } from "@/server/content";

export const metadata: Metadata = pageMetadata({
  title: "About Haseeb Raza",
  description: "Background, internships at NexAppra and Amrood Labs, education at FAST-NUCES, and the tools I use.",
  path: "/about",
  type: "profile",
});

/** About page (Addendum 01 section 4, FR-025 to FR-030). No portrait until the owner supplies one (CONF-14). */
export default async function AboutPage() {
  const [settings, experience, education, groups, certificates] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkillGroups(),
    getCertifications(),
  ]);
  const bio = settings.identity?.bioMd;
  const colophon = settings.colophon?.bodyMd;

  return (
    <div className="pb-s8 lg:pb-s9">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl("/about"),
          mainEntity: personLd(settings),
        }}
      />
      <div className="container-page pt-s7 md:pt-s9">
        <h1 className="text-title">About</h1>
        <div className="mt-s6 text-body-long">
          {bio ? <TextBlocks value={bio} /> : <Tbd>Your bio, 120 to 220 words</Tbd>}
        </div>
      </div>

      <Section id="experience" title={defaultSectionHeadings.experience}>
        <ExperienceList entries={experience} />
      </Section>
      <Section id="education" title={defaultSectionHeadings.education}>
        <EducationList entries={education} />
      </Section>
      <Section id="technologies" title={defaultSectionHeadings.technologies}>
        <TechnologyList groups={groups} />
      </Section>
      <Section id="certificates" title={defaultSectionHeadings.certificates}>
        <CertificateList items={certificates} />
      </Section>
      <Currently currently={settings.currently} title={defaultSectionHeadings.currently} />
      <Section id="colophon" title="How this site is built" layout="side">
        <div className="text-body-long">
          {colophon ? (
            <TextBlocks value={colophon} />
          ) : (
            <Tbd>A paragraph about how this site is built, with a diagram</Tbd>
          )}
        </div>
      </Section>
    </div>
  );
}
