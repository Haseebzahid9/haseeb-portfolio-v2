import { Section } from "@/components/public/Section";
import { TextLink } from "@/components/public/TextLink";
import { formatMonth } from "@/lib/format";
import type { PublicSettings } from "@/lib/schemas/settings";

/** "Currently building" as a dated list, shown only when the owner has items (FR-007, UI_UX 8.5). */
export function Currently({
  currently,
  title,
  intro,
  tone,
}: {
  currently: PublicSettings["currently"];
  title: string;
  intro?: string;
  tone?: "paper" | "surface";
}) {
  if (!currently?.items.length) return null;
  return (
    <Section id="now" title={title} intro={intro} tone={tone} layout="side">
      <ul className="border-t border-rule">
        {currently.items.map((item) => (
          <li key={item.text} className="grid gap-s1 border-b border-rule py-s4 sm:grid-cols-[auto_1fr] sm:gap-x-s5">
            <time dateTime={currently.updatedAt} className="tabular font-mono text-small text-ink-3">
              {formatMonth(currently.updatedAt)}
            </time>
            <p className="text-body">{item.url ? <TextLink href={item.url}>{item.text}</TextLink> : item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
