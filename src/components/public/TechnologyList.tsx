"use client";

import { Brain } from "@phosphor-icons/react/dist/ssr/Brain";
import { ChartBar } from "@phosphor-icons/react/dist/ssr/ChartBar";
import { Code } from "@phosphor-icons/react/dist/ssr/Code";
import { Database } from "@phosphor-icons/react/dist/ssr/Database";
import { Eye } from "@phosphor-icons/react/dist/ssr/Eye";
import { HardDrives } from "@phosphor-icons/react/dist/ssr/HardDrives";
import { Layout } from "@phosphor-icons/react/dist/ssr/Layout";
import { ShieldCheck } from "@phosphor-icons/react/dist/ssr/ShieldCheck";
import { Wrench } from "@phosphor-icons/react/dist/ssr/Wrench";
import Link from "next/link";
import { Fragment, useState } from "react";
import { CardShell, IconCircle } from "@/components/ui/Cards";
import { TechMark } from "@/components/ui/TechLogo";
import { cn } from "@/lib/cn";
import { siteImageUrl } from "@/lib/media";
import type { SkillGroup } from "@/server/services/public-content";

/** The icon of a category, by what its name says; a renamed or new category still gets one. */
const icons: [RegExp, typeof Code][] = [
  [/language/i, Code],
  [/front/i, Layout],
  [/back/i, HardDrives],
  [/data ?base/i, Database],
  [/vision/i, Eye],
  [/secur/i, ShieldCheck],
  [/data science/i, ChartBar],
  [/ai|machine/i, Brain],
];

function Group({ group }: { group: SkillGroup }) {
  const [chosen, setChosen] = useState<number | string | null>(null);
  const skill = group.skills.find((s) => s.id === chosen);
  const Icon = icons.find(([pattern]) => pattern.test(group.name))?.[1] ?? Wrench;
  return (
    <CardShell className="w-full">
      <div className="flex items-center gap-s4">
        <IconCircle>
          <Icon size={20} />
        </IconCircle>
        <h3 className="text-subheading">{group.name}</h3>
      </div>
      <ul className="flex flex-wrap gap-s2">
        {group.skills.map((item) => {
          const used = item.projects.length || item.internships.length;
          const mark = <TechMark name={item.name} logoUrl={item.logoBase ? siteImageUrl(item.logoBase) : null} />;
          const shape = "inline-flex min-h-target-fine items-center gap-s2 rounded-chip border px-s3 text-small pointer-coarse:min-h-target";
          return (
            <li key={item.id}>
              {used ? (
                <button
                  type="button"
                  aria-expanded={chosen === item.id}
                  onClick={() => setChosen(chosen === item.id ? null : item.id)}
                  className={cn(shape, "transition-colors hover:border-accent", chosen === item.id ? "border-accent bg-accent-wash" : "border-rule")}
                >
                  {mark}
                  {item.name}
                </button>
              ) : (
                <span className={cn(shape, "border-rule")}>
                  {mark}
                  {item.name}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div aria-live="polite" className="mt-auto text-small text-ink-2">
        {skill ? (
          <div className="border-t border-rule pt-s3">
            {skill.projects.length ? (
              <p>
                {skill.name} is used in{" "}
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
            {skill.internships.length ? <p>Internship at {skill.internships.join(" and ")}</p> : null}
          </div>
        ) : null}
      </div>
    </CardShell>
  );
}

/**
 * A card per category with a colour chip for every technology; choosing a chip shows where it was used (Addendum 03
 * section 7, FR-028, FR-113). No bars, levels or percentages.
 */
export function TechnologyList({ groups }: { groups: SkillGroup[] }) {
  if (!groups.length) return null;
  return (
    <ul className="columns-1 gap-s5 md:columns-2 lg:columns-3">
      {groups.map((group) => (
        <li key={group.id} className="mb-s5 flex min-w-0 break-inside-avoid">
          <Group group={group} />
        </li>
      ))}
    </ul>
  );
}
