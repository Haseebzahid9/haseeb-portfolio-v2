import { Tbd } from "@/components/public/Tbd";
import { TextBlocks } from "@/components/public/TextBlocks";
import type { EducationEntry } from "@/server/services/public-content";

/** Education in the same row structure as experience (FR-027, FR-115). */
export function EducationList({ entries }: { entries: EducationEntry[] }) {
  if (!entries.length) {
    return (
      <p>
        <Tbd>Education</Tbd>
      </p>
    );
  }
  return (
    <ol>
      {entries.map((entry) => (
        <li key={entry.id} className="grid gap-s2 border-t border-rule py-s6 lg:grid-cols-12 lg:gap-x-s5">
          <p className="tabular text-small text-ink-2 lg:col-span-3">
            {entry.endYear ? `${entry.startYear} to ${entry.endYear}` : `From ${entry.startYear}`}
            {entry.isExpected ? " (expected)" : ""}
          </p>
          <div className="flex min-w-0 flex-col gap-s2 lg:col-span-9">
            <h3 className="text-subheading">
              {entry.degree}
              {entry.field ? `, ${entry.field}` : ""}
            </h3>
            <p className="text-body" translate="no">
              {entry.institution}
            </p>
            {entry.description ? <TextBlocks value={entry.description} className="text-body" /> : null}
            {entry.coursework.length ? (
              <p className="max-w-reading text-small text-ink-2">Coursework: {entry.coursework.join(", ")}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
