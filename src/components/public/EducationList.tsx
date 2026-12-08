import { TextBlocks } from "@/components/public/TextBlocks";
import { CardShell, Chip } from "@/components/ui/Cards";
import { OrgMark } from "@/components/ui/TechLogo";
import { siteImageUrl } from "@/lib/media";
import type { EducationEntry } from "@/server/services/public-content";

/** One card per degree, coursework as chips (Addendum 03 section 7, FR-027, FR-115). */
export function EducationList({ entries }: { entries: EducationEntry[] }) {
  if (!entries.length) return null;
  return (
    <ol className="flex flex-col gap-s5">
      {entries.map((entry) => (
        <li key={entry.id}>
          <CardShell>
            <div className="flex items-start gap-s4">
              <OrgMark kind="university" logoUrl={entry.logoBase ? siteImageUrl(entry.logoBase) : null} size={40} />
              <div className="min-w-0">
                <h3 className="text-subheading wrap-break-word">
                  {entry.degree}
                  {entry.field ? `, ${entry.field}` : ""}
                </h3>
                <p className="text-body text-ink-2" translate="no">
                  {entry.institution}
                </p>
              </div>
            </div>
            <p className="tabular font-mono text-small text-ink-2">
              {entry.endYear ? `${entry.startYear} to ${entry.endYear}` : `From ${entry.startYear}`}
              {entry.isExpected ? " (expected)" : ""}
            </p>
            {entry.description ? <TextBlocks value={entry.description} className="text-body" /> : null}
            {entry.coursework.length ? (
              <ul aria-label="Coursework" className="flex flex-wrap gap-s2">
                {entry.coursework.map((course) => (
                  <li key={course}>
                    <Chip>{course}</Chip>
                  </li>
                ))}
              </ul>
            ) : null}
          </CardShell>
        </li>
      ))}
    </ol>
  );
}
