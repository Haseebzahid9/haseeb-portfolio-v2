import { TextBlocks } from "@/components/public/TextBlocks";
import { Tag } from "@/components/ui/Tag";
import { siteImageUrl } from "@/lib/media";
import { TechMark } from "@/components/ui/TechLogo";
import type { EducationEntry } from "@/server/services/public-content";

/** Education in one panel, coursework as outlined tags (Addendum 02 section 5.8, FR-027, FR-115). */
export function EducationList({ entries }: { entries: EducationEntry[] }) {
  if (!entries.length) return null;
  return (
    <ol className="divide-y divide-rule border border-rule bg-surface">
      {entries.map((entry) => (
        <li key={entry.id} className="flex gap-s4 p-s5 lg:p-s6">
          <TechMark name={entry.institution} logoUrl={entry.logoBase ? siteImageUrl(entry.logoBase) : null} size={40} className="text-ink-2 max-sm:hidden" />
          <div className="flex min-w-0 flex-col items-start gap-s3">
            <h3 className="text-subheading wrap-break-word">
              {entry.degree}
              {entry.field ? `, ${entry.field}` : ""}
            </h3>
            <p className="text-body" translate="no">
              {entry.institution}
            </p>
            <p className="tabular font-mono text-small text-ink-2">
              {entry.endYear ? `${entry.startYear} to ${entry.endYear}` : `From ${entry.startYear}`}
              {entry.isExpected ? " (expected)" : ""}
            </p>
            {entry.description ? <TextBlocks value={entry.description} className="text-body" /> : null}
            {entry.coursework.length ? (
              <ul aria-label="Coursework" className="flex flex-wrap gap-s2">
                {entry.coursework.map((course) => (
                  <li key={course}>
                    <Tag>{course}</Tag>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
