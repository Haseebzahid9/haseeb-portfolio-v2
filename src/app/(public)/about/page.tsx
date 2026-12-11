import type { Metadata } from "next";
import { ContactInvite, Expertise, Toolkit, WorkingOn } from "@/components/public/AboutBlocks";
import { ActivityList } from "@/components/public/ActivityList";
import { CertificateList } from "@/components/public/CertificateList";
import { EducationList } from "@/components/public/EducationList";
import { ExperienceList } from "@/components/public/ExperienceList";
import { Section } from "@/components/public/Section";
import { TechnologyList } from "@/components/public/TechnologyList";
import { TextBlocks } from "@/components/public/TextBlocks";
import { JsonLd } from "@/components/public/JsonLd";
import { CardShell } from "@/components/ui/Cards";
import { availabilityLine } from "@/lib/format";
import { siteImageUrl } from "@/lib/media";
import { site } from "@/lib/site";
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

/** About page (Addendum 03 section 7, FR-025 to FR-030): the text, a quick facts card with the portrait, then cards. */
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
  const identity = settings.identity;
  const facts: [string, string | undefined][] = [
    ["Location", identity?.location],
    ["Degree", [identity?.programme, identity?.institution].filter(Boolean).join(", ") || undefined],
    ["Graduating", identity?.graduationYear?.toString()],
    ["Languages", identity?.languages?.join(", ")],
    ["Soft skills", identity?.softSkills?.join(", ")],
    ["Availability", availabilityLine(settings.availability) ?? undefined],
  ];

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
      <div className="container-page py-s7 md:py-s8">
        <h1 className="text-title">About</h1>
        <div className="mt-s6 grid items-start gap-s7 lg:grid-cols-12 lg:gap-x-s5">
          <div className="flex min-w-0 flex-col gap-s7 lg:col-span-7">
            {bio ? <TextBlocks value={bio} className="text-body-long" /> : null}
            <Expertise items={identity?.expertise} />
          </div>
          <CardShell interactive={false} className="items-center lg:col-span-4 lg:col-start-9">
            {/* eslint-disable-next-line @next/next/no-img-element -- one already sized portrait file */}
            <img
              src={settings.portrait ? siteImageUrl(settings.portrait.base) : site.portrait}
              alt={`Portrait of ${identity?.displayName ?? site.name}`}
              width={160}
              height={160}
              // vibe-ignore: the portrait is round (owner decision 5)
              className="size-40 rounded-full border border-accent object-cover p-s1"
            />
            <dl className="w-full divide-y divide-rule">
              {facts.map(([term, value]) =>
                value ? (
                  <div key={term} className="py-s3">
                    <dt className="text-label text-ink-3">{term}</dt>
                    <dd className="text-small">{value}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          </CardShell>
        </div>
      </div>

      {identity?.toolkit?.length || identity?.focus?.length ? (
        <section className="bg-surface">
          <div className="container-page grid gap-s6 py-s6 lg:grid-cols-12 lg:gap-x-s5 lg:py-s7">
            <div className="min-w-0 lg:col-span-5">
              <Toolkit items={identity?.toolkit} />
            </div>
            <div className="min-w-0 lg:col-span-7">
              <WorkingOn items={identity?.focus} />
            </div>
          </div>
        </section>
      ) : null}
      <Section id="experience" title={defaultSectionHeadings.experience}>
        <ExperienceList entries={experience} />
      </Section>
      <Section id="education" tone="surface" title={defaultSectionHeadings.education}>
        <EducationList entries={education} />
      </Section>
      <Section id="technologies" title={defaultSectionHeadings.technologies}>
        <TechnologyList groups={groups} />
      </Section>
      <Section id="certificates" tone="surface" title={defaultSectionHeadings.certificates}>
        <CertificateList items={certificates} />
      </Section>
      {identity?.activities?.length ? (
        <Section id="activities" title="Leadership and activities">
          <ActivityList items={identity.activities} />
        </Section>
      ) : null}
      {colophon ? (
        <Section id="colophon" tone="surface" title="How this site is built" layout="side">
          <TextBlocks value={colophon} className="text-body-long" />
        </Section>
      ) : null}
      <ContactInvite availability={availabilityLine(settings.availability)} />
    </div>
  );
}
