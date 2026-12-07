import { Reveal } from "@/components/motion/Reveal";
import { TextBlocks } from "@/components/public/TextBlocks";
import { TextLink } from "@/components/public/TextLink";
import { Tag } from "@/components/ui/Tag";
import { siteImageUrl } from "@/lib/media";
import { TechLogo, TechMark } from "@/components/ui/TechLogo";
import { cn } from "@/lib/cn";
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

/**
 * A timeline: one line with a square node per role, filled for a current one (Addendum 02 section 5.7, FR-026,
 * FR-114). Each entry fades in once as it scrolls into view.
 */
export function ExperienceList({ entries }: { entries: ExperienceEntry[] }) {
  if (!entries.length) return null;
  return (
    // vibe-ignore: the 1 px line of the timeline (Addendum 02 section 5.7), not a stripe on a card
    <ol className="ml-s2 border-l border-rule">
      {entries.map((entry) => {
        const place = [entry.location, entry.locationType && locationLabels[entry.locationType]].filter(Boolean);
        return (
          <li key={entry.id} className="relative pb-s7 pl-s6 last:pb-0">
            <span
              aria-hidden="true"
              className={cn(
                "absolute top-s2 left-0 size-s3 -translate-x-1/2 border",
                entry.isCurrent ? "border-accent bg-accent" : "border-ink bg-paper",
              )}
            />
            <Reveal className="flex gap-s4">
              <TechMark name={entry.organisation} logoUrl={entry.logoBase ? siteImageUrl(entry.logoBase) : null} size={40} className="text-ink-2 max-sm:hidden" />
              <div className="flex min-w-0 flex-col items-start gap-s3">
                <h3 className="text-subheading wrap-break-word">
                  {entry.role},{" "}
                  {entry.organisationUrl ? (
                    <TextLink href={entry.organisationUrl} translate="no">
                      {entry.organisation}
                    </TextLink>
                  ) : (
                    <span translate="no">{entry.organisation}</span>
                  )}
                </h3>
                <div className="flex flex-wrap items-center gap-x-s4 gap-y-s2 text-small text-ink-2">
                  <Tag>{employmentLabels[entry.employmentType]}</Tag>
                  <span className="tabular font-mono">
                    {monthRange(entry.startMonth, entry.endMonth, entry.isCurrent)}
                  </span>
                  {place.length ? <span>{place.join(", ")}</span> : null}
                </div>
                {entry.description ? <TextBlocks value={entry.description} className="text-body" /> : null}
                {entry.technologies.length ? (
                  <ul aria-label="Technologies" className="flex flex-wrap gap-x-s4 gap-y-s2">
                    {entry.technologies.map((name) => (
                      <li key={name}>
                        <TechLogo name={name} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
