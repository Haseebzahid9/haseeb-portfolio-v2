import type { Metadata } from "next";
import Link from "next/link";
import { Currently } from "@/components/public/Currently";
import { Section } from "@/components/public/Section";
import { Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import { monthRange, paragraphs } from "@/lib/format";
import { getEducation, getExperience, getSettings, getSkillGroups } from "@/server/content";

export const metadata: Metadata = { title: "About", description: "Experience, education and skills." };

const employmentLabels = {
  internship: "Internship",
  part_time: "Part time",
  full_time: "Full time",
  freelance: "Freelance",
  volunteer: "Volunteer",
} as const;

const locationLabels = { on_site: "On site", remote: "Remote", hybrid: "Hybrid" } as const;

function Prose({ text, missing }: { text: string | undefined; missing: string }) {
  return (
    <div className="flex max-w-reading flex-col gap-s4 text-body-long">
      {text ? (
        paragraphs(text).map((p, i) => <p key={i}>{p}</p>)
      ) : (
        <p>
          <Tbd>{missing}</Tbd>
        </p>
      )}
    </div>
  );
}

/** About page (UI_UX 9.3, FR-025 to FR-030). No portrait until the owner supplies one (CONF-14). */
export default async function AboutPage() {
  const [settings, experience, education, groups] = await Promise.all([
    getSettings(),
    getExperience(),
    getEducation(),
    getSkillGroups(),
  ]);
  const certifications = settings.certifications?.items ?? [];

  return (
    <div className="pb-s8 lg:pb-s9">
      <div className="container-page pt-s7 md:pt-s9">
        <h1 className="text-title">About</h1>
        <div className="mt-s6">
          <Prose text={settings.identity?.bioMd} missing="Your bio, 120 to 220 words" />
        </div>
      </div>

      <Section id="experience" title="Experience" wide>
        {experience.length ? (
          <ol className="flex flex-col gap-s7">
            {experience.map((entry) => (
              <li key={entry.id} className="grid gap-s2 lg:grid-cols-9 lg:gap-x-s5">
                <p className="tabular text-small text-ink-2 lg:col-span-3">
                  {monthRange(entry.startMonth, entry.endMonth, entry.isCurrent)}
                </p>
                <div className="flex flex-col gap-s2 lg:col-span-6">
                  <h3 className="text-subheading">
                    {entry.role},{" "}
                    {entry.organisationUrl ? (
                      <TextLink href={entry.organisationUrl} translate="no">
                        {entry.organisation}
                      </TextLink>
                    ) : (
                      <span translate="no">{entry.organisation}</span>
                    )}
                  </h3>
                  <p className="text-small text-ink-2">
                    {[
                      employmentLabels[entry.employmentType],
                      entry.location,
                      entry.locationType && locationLabels[entry.locationType],
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {paragraphs(entry.description).map((p, i) => (
                    <p key={i} className="max-w-reading text-body">
                      {p}
                    </p>
                  ))}
                  {entry.technologies.length ? (
                    <p className="text-small text-ink-2">{entry.technologies.join(", ")}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p>
            <Tbd>Experience entries</Tbd>
          </p>
        )}
      </Section>

      <Section id="education" title="Education" wide>
        {education.length ? (
          <ol className="flex flex-col gap-s7">
            {education.map((entry) => (
              <li key={entry.id} className="grid gap-s2 lg:grid-cols-9 lg:gap-x-s5">
                <p className="tabular text-small text-ink-2 lg:col-span-3">
                  {entry.endYear ? `${entry.startYear} to ${entry.endYear}` : `From ${entry.startYear}`}
                  {entry.isExpected ? " (expected)" : ""}
                </p>
                <div className="flex flex-col gap-s2 lg:col-span-6">
                  <h3 className="text-subheading">
                    {entry.degree}
                    {entry.field ? `, ${entry.field}` : ""}
                  </h3>
                  <p className="text-body" translate="no">
                    {entry.institution}
                  </p>
                  {paragraphs(entry.description).map((p, i) => (
                    <p key={i} className="max-w-reading text-body">
                      {p}
                    </p>
                  ))}
                  {entry.coursework.length ? (
                    <p className="max-w-reading text-small text-ink-2">Coursework: {entry.coursework.join(", ")}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p>
            <Tbd>Education</Tbd>
          </p>
        )}
      </Section>

      <Section id="skills" title="Skills" wide>
        {groups.length ? (
          <>
            {/* Category names group the CV's lists and are not yet confirmed by the owner. */}
            <p className="text-small">
              <Tbd>Confirm how these skills are grouped</Tbd>
            </p>
            <div className="mt-s5 flex flex-col gap-s6">
              {groups.map((group) => (
                <div key={group.id} className="grid gap-s2 lg:grid-cols-9 lg:gap-x-s5">
                  <h3 className="text-label text-ink-3 lg:col-span-3">{group.name}</h3>
                  <ul className="flex flex-wrap items-start gap-x-s5 gap-y-s2 text-body lg:col-span-6">
                    {group.skills.map((skill) => (
                      <li key={skill.id}>
                        {skill.projects.length ? (
                          <details>
                            <summary className="cursor-pointer underline-offset-4 hover:underline">
                              {skill.name} ({skill.projects.length}{" "}
                              {skill.projects.length === 1 ? "project" : "projects"})
                            </summary>
                            <ul className="mt-s2 flex flex-col gap-s2 text-small">
                              {skill.projects.map((p) => (
                                <li key={p.slug}>
                                  <Link href={`/work/${p.slug}`} className="text-link">
                                    {p.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </details>
                        ) : (
                          skill.name
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </>
        ) : (
          <p>
            <Tbd>Skills</Tbd>
          </p>
        )}
      </Section>

      {certifications.length ? (
        <Section id="certifications" title="Certifications">
          <ul className="flex flex-col gap-s4 text-body">
            {certifications.map((c) => (
              <li key={`${c.name}-${c.issuer}`}>
                {c.url ? <TextLink href={c.url}>{c.name}</TextLink> : c.name}, {c.issuer}
                {c.year ? <span className="tabular">, {c.year}</span> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Currently currently={settings.currently} />

      <Section id="colophon" title="How this site is built">
        <Prose text={settings.colophon?.bodyMd} missing="A paragraph about how this site is built, with a diagram" />
      </Section>
    </div>
  );
}
