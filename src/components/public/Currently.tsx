import { Section } from "@/components/public/Section";
import { TextLink } from "@/components/public/TextLink";
import { formatMonth } from "@/lib/format";
import type { PublicSettings } from "@/lib/schemas/settings";

/** "Currently exploring", shown only when the owner has items (FR-007, UI_UX 8.5). */
export function Currently({
  currently,
  title,
  intro,
}: {
  currently: PublicSettings["currently"];
  title: string;
  intro?: string;
}) {
  if (!currently?.items.length) return null;
  return (
    <Section id="now" title={title} intro={intro} layout="side">
      <ul className="flex flex-col gap-s3 text-body-long">
        {currently.items.map((item) => (
          <li key={item.text}>{item.url ? <TextLink href={item.url}>{item.text}</TextLink> : item.text}</li>
        ))}
      </ul>
      <p className="tabular mt-s4 text-small text-ink-3">Updated {formatMonth(currently.updatedAt)}</p>
    </Section>
  );
}
