import Link from "next/link";
import { Tbd } from "@/components/public/Tbd";
import type { SkillGroup } from "@/server/services/public-content";

const count = (n: number) => (n === 1 ? "used in 1 project" : `used in ${n} projects`);

/**
 * Skills as grouped plain text: no logos, bars or levels (FR-028, FR-113). A skill used in a published
 * project links to those projects. The count appears on hover and focus, and stays visible on touch screens.
 */
export function TechnologyList({ groups }: { groups: SkillGroup[] }) {
  if (!groups.length) {
    return (
      <p>
        <Tbd>Skills</Tbd>
      </p>
    );
  }
  return (
    <div>
      {groups.map((group) => (
        <div key={group.id} className="grid gap-s2 border-t border-rule py-s5 lg:grid-cols-12 lg:gap-x-s5">
          <h3 className="text-label text-ink-3 lg:col-span-3">{group.name}</h3>
          <ul className="-mx-s2 flex flex-wrap gap-s2 text-body lg:col-span-9">
            {group.skills.map((skill) => (
              <li key={skill.id} className="px-s2">
                {skill.projects.length ? (
                  <Link href={`/projects?tech=${skill.slug}`} className="group relative text-link">
                    {skill.name}
                    {/* Clipped to a pixel until shown: an invisible full-width label would widen a narrow page. */}
                    <span className="pointer-events-none absolute top-full left-0 z-10 size-px overflow-hidden rounded-popover bg-surface text-small whitespace-nowrap text-ink-2 opacity-0 shadow-float group-hover:size-auto group-hover:px-s2 group-hover:py-s1 group-hover:opacity-100 group-focus-visible:size-auto group-focus-visible:px-s2 group-focus-visible:py-s1 group-focus-visible:opacity-100 pointer-coarse:static pointer-coarse:ml-s2 pointer-coarse:size-auto pointer-coarse:bg-transparent pointer-coarse:opacity-100 pointer-coarse:shadow-none">
                      <span className="sr-only">, </span>
                      {count(skill.projects.length)}
                    </span>
                  </Link>
                ) : (
                  skill.name
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
