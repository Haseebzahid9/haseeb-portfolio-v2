import Link from "next/link";
import { Button } from "@/components/public/Button";
import { ContactChannels } from "@/components/public/ContactChannels";
import { Currently } from "@/components/public/Currently";
import { Hero } from "@/components/public/Hero";
import { ProjectEntry } from "@/components/public/ProjectEntry";
import { Section } from "@/components/public/Section";
import { Fact, Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import { monthRange, tbd } from "@/lib/format";
import { selectFeatured } from "@/lib/projects";
import { getExperience, getProjects, getSettings } from "@/server/content";

/** Home, in the order of UI_UX 8: hero, selected work, introduction, currently, experience, contact. */
export default async function HomePage() {
  const [settings, projects, experience] = await Promise.all([getSettings(), getProjects(), getExperience()]);
  const featured = selectFeatured(projects);
  const recent = [...experience].sort((a, b) => b.startMonth.localeCompare(a.startMonth)).slice(0, 2);

  return (
    <div className="pb-s8 lg:pb-s9">
      <Hero settings={settings} />

      <section id="work" aria-labelledby="work-heading" className="container-page pt-s8 lg:pt-s10">
        <div className="flex flex-wrap items-baseline justify-between gap-s4">
          <h2 id="work-heading" className="text-heading">
            Selected work
          </h2>
          {projects.length ? (
            <Link href="/work" className="text-link text-small">
              All projects ({projects.length})
            </Link>
          ) : null}
        </div>
        {featured.length ? (
          <ul className="mt-s6">
            {featured.map((project, index) => (
              <li key={project.slug} className="border-t border-rule py-s6">
                <ProjectEntry project={project} layout={index === 0 ? "lead" : "row"} headingLevel="h3" />
              </li>
            ))}
          </ul>
        ) : (
          // The spec omits an empty section. It stays, marked, so "View work" has a target until a project exists.
          <p className="mt-s5 text-body">
            <Tbd>No project is published yet</Tbd>
          </p>
        )}
      </section>

      <Section id="intro" title="About">
        <p className="text-body-long">
          {settings.identity?.intro ?? <Tbd>A short introduction in your own words</Tbd>}
        </p>
        <p className="mt-s4">
          <TextLink href="/about">More about me</TextLink>
        </p>
      </Section>

      <Currently currently={settings.currently} />

      <Section id="experience" title="Experience" wide>
        {recent.length ? (
          <ol className="flex flex-col gap-s6">
            {recent.map((entry) => (
              <li key={entry.id} className="grid gap-s2 lg:grid-cols-9 lg:gap-x-s5">
                <p className="tabular text-small text-ink-2 lg:col-span-3">
                  {monthRange(entry.startMonth, entry.endMonth, entry.isCurrent)}
                </p>
                <div className="lg:col-span-4">
                  <h3 className="text-subheading">
                    {entry.role}, <span translate="no">{entry.organisation}</span>
                  </h3>
                  <p className="mt-s2 text-body text-ink-2">{entry.description || <Tbd>What you did there</Tbd>}</p>
                </div>
                <p className="text-small text-ink-2 lg:col-span-2">
                  <Fact value={entry.location ?? tbd("Location")} />
                </p>
              </li>
            ))}
          </ol>
        ) : (
          <p>
            <Tbd>Experience entries</Tbd>
          </p>
        )}
        <p className="mt-s6">
          <TextLink href="/about#experience">Full experience and education</TextLink>
        </p>
      </Section>

      <div className="container-page pt-s8 lg:pt-s9">
        <hr className="border-rule" />
      </div>
      <Section id="contact" title="Contact">
        <ContactChannels settings={settings} />
        <Button href="/contact" className="mt-s6">
          Write a message
        </Button>
      </Section>
    </div>
  );
}
