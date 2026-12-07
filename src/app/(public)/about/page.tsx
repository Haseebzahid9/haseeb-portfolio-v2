import type { Metadata } from "next";
import { CertificateList } from "@/components/public/CertificateList";
import { Currently } from "@/components/public/Currently";
import { EducationList } from "@/components/public/EducationList";
import { ExperienceList } from "@/components/public/ExperienceList";
import { Section } from "@/components/public/Section";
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

/** About page (Addendum 01 section 4, FR-025 to FR-030). The portrait lives in the home hero only. */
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
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl("/about"),
          mainEntity: personLd(settings),
        }}
      />
      <div className="container-page py-s7 md:py-s9">
        <h1 className="text-title">About</h1>
        {bio ? <TextBlocks value={bio} className="mt-s6 text-body-long" /> : null}
      </div>

      <Section id="experience" tone="surface" title={defaultSectionHeadings.experience}>
        <ExperienceList entries={experience} />
      </Section>
      <Section id="education" title={defaultSectionHeadings.education}>
        <EducationList entries={education} />
      </Section>
      <Section id="technologies" tone="surface" title={defaultSectionHeadings.technologies}>
        <TechnologyList groups={groups} />
      </Section>
      <Section id="certificates" title={defaultSectionHeadings.certificates}>
        <CertificateList items={certificates} />
      </Section>
      <Currently currently={settings.currently} tone="surface" title={defaultSectionHeadings.currently} />
      {colophon ? (
        <Section id="colophon" tone={settings.currently?.items.length ? "paper" : "surface"} title="How this site is built" layout="side">
          <TextBlocks value={colophon} className="text-body-long" />
        </Section>
      ) : null}
    </div>
  );
}
