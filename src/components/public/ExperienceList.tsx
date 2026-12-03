import { TextBlocks } from "@/components/public/TextBlocks";
import { Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import { monthRange } from "@/lib/format";
import type { ExperienceEntry } from "@/server/services/public-content";

const employmentLabels = {
  internship: "Internship",
  part_time: "Part time",
  full_time: "Full time",
  freelance: "Freelance",
  volunteer: "Volunteer",
} as const;

const locationLabels = { on_site: "On site", remote: "Remote", hybrid: "Hybrid" } as const;

/** Full experience entries as rows, with no timeline decoration (FR-026, FR-114). */
export function ExperienceList({ entries }: { entries: ExperienceEntry[] }) {
  if (!entries.length) {
    return (
      <p>
        <Tbd>Experience entries</Tbd>
      </p>
    );
  }
  return (
    <ol>
      {entries.map((entry) => (
        <li key={entry.id} className="grid gap-s2 border-t border-rule py-s6 lg:grid-cols-12 lg:gap-x-s5">
          <p className="tabular text-small text-ink-2 lg:col-span-3">
            {monthRange(entry.startMonth, entry.endMonth, entry.isCurrent)}
          </p>
          <div className="flex min-w-0 flex-col gap-s2 lg:col-span-6">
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
            {entry.description ? (
              <TextBlocks value={entry.description} className="text-body" />
            ) : (
              <p>
                <Tbd>What you did there</Tbd>
              </p>
            )}
          </div>
          {entry.technologies.length ? (
            <p className="text-small text-ink-2 lg:col-span-3">
              <span className="sr-only">Technologies: </span>
              {entry.technologies.join(", ")}
            </p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
