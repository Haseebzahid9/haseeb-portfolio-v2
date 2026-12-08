import { Reveal } from "@/components/motion/Reveal";
import { TextBlocks } from "@/components/public/TextBlocks";
import { TextLink } from "@/components/public/TextLink";
import { CardShell, Chip } from "@/components/ui/Cards";
import { OrgMark, TechLogo } from "@/components/ui/TechLogo";
import { cn } from "@/lib/cn";
import { monthRange } from "@/lib/format";
import { siteImageUrl } from "@/lib/media";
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
 * A timeline of cards (Addendum 03 section 7, FR-026, FR-114): a line that draws as you scroll, a square node per role
 * and the current or most recent card marked with the accent edge.
 */
export function ExperienceList({ entries }: { entries: ExperienceEntry[] }) {
  if (!entries.length) return null;
  const highlighted = entries.find((entry) => entry.isCurrent) ?? entries[0];
  return (
    <ol className="timeline relative ml-s2">
      {entries.map((entry) => {
        const place = [entry.location, entry.locationType && locationLabels[entry.locationType]].filter(Boolean);
        return (
          <li key={entry.id} className="relative pb-s6 pl-s6 last:pb-0">
            <span
              aria-hidden="true"
              className={cn("absolute top-s6 left-0 z-10 size-s3 -translate-x-1/2 border", entry === highlighted ? "border-accent bg-accent" : "border-ink bg-paper")}
            />
            <Reveal>
              <CardShell active={entry === highlighted}>
                <div className="flex items-start gap-s4">
                  <OrgMark kind="company" logoUrl={entry.logoBase ? siteImageUrl(entry.logoBase) : null} size={40} />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-subheading wrap-break-word">{entry.role}</h3>
                    <p className="text-body text-ink-2" translate="no">
                      {entry.organisationUrl ? <TextLink href={entry.organisationUrl}>{entry.organisation}</TextLink> : entry.organisation}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-x-s4 gap-y-s2 text-small text-ink-2">
                  <Chip>{employmentLabels[entry.employmentType]}</Chip>
                  <span className="tabular font-mono">{monthRange(entry.startMonth, entry.endMonth, entry.isCurrent)}</span>
                  {place.length ? <span>{place.join(", ")}</span> : null}
                </div>
                {entry.description ? <TextBlocks value={entry.description} className="text-body" /> : null}
                {entry.technologies.length ? (
                  <ul aria-label="Technologies" className="flex flex-wrap gap-s2">
                    {entry.technologies.map((name) => (
                      <li key={name} className="rounded-chip border border-rule px-s3 py-s1">
                        <TechLogo name={name} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </CardShell>
            </Reveal>
          </li>
        );
      })}
    </ol>
  );
}
