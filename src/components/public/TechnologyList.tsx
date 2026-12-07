import Link from "next/link";
import { Fragment } from "react";
import { Tabs } from "@/components/ui/Tabs";
import { siteImageUrl } from "@/lib/media";
import { TechMark } from "@/components/ui/TechLogo";
import type { SkillGroup } from "@/server/services/public-content";

function SkillRow({ skill }: { skill: SkillGroup["skills"][number] }) {
  return (
    <li className="flex min-w-0 gap-s4 border-b border-rule py-s4">
      <TechMark name={skill.name} logoUrl={skill.logoBase ? siteImageUrl(skill.logoBase) : null} className="mt-s1 text-ink-2" />
      <div className="min-w-0">
        <p className="text-body font-semibold wrap-break-word">{skill.name}</p>
        {skill.projects.length ? (
          <p className="text-small text-ink-2">
            Used in{" "}
            {skill.projects.map((project, index) => (
              <Fragment key={project.slug}>
                {index ? ", " : null}
                <Link href={`/projects/${project.slug}`} scroll={false} className="text-link">
                  {project.title}
                </Link>
              </Fragment>
            ))}
          </p>
        ) : null}
        {skill.internships.length ? (
          <p className="text-small text-ink-2">Internship at {skill.internships.join(" and ")}</p>
        ) : null}
      </div>
    </li>
  );
}

/**
 * One tab per category, a row per technology: its mark, its name and where it was used (Addendum 02 section 5.6,
 * FR-028, FR-113). No bars, levels or percentages.
 */
export function TechnologyList({ groups }: { groups: SkillGroup[] }) {
  if (!groups.length) return null;
  return (
    <Tabs
      label="Technology categories"
      items={groups.map((group) => ({
        key: String(group.id),
        label: group.name,
        content: (
          <ul className="grid gap-x-s7 lg:grid-cols-2">
            {group.skills.map((skill) => (
              <SkillRow key={skill.id} skill={skill} />
            ))}
          </ul>
        ),
      }))}
    />
  );
}
