import { Tbd } from "@/components/public/Tbd";
import { TextLink } from "@/components/public/TextLink";
import type { Certificate } from "@/server/services/public-content";

/** Certificates as a two-column list (FR-117). Image thumbnails and the viewer arrive with uploads (Phase 5). */
export function CertificateList({ items }: { items: Certificate[] }) {
  if (!items.length) {
    return (
      <p>
        <Tbd>Certificates</Tbd>
      </p>
    );
  }
  return (
    <ul className="grid md:grid-cols-2 md:gap-x-s5">
      {items.map((item) => (
        <li key={item.id} className="flex min-w-0 flex-col gap-s2 border-t border-rule py-s5">
          <h3 className="text-subheading wrap-break-word">{item.name}</h3>
          <p className="text-small text-ink-2">
            <span translate="no">{item.issuer}</span>
            {item.issueMonth ? <span className="tabular">, {item.issueMonth.slice(0, 4)}</span> : null}
          </p>
          {item.credentialId ? <p className="text-small text-ink-2">Credential ID: {item.credentialId}</p> : null}
          {item.description ? <p className="text-body">{item.description}</p> : null}
          {item.credentialUrl ? (
            <p className="text-small">
              <TextLink href={item.credentialUrl} external>
                View certificate<span className="sr-only">: {item.name}</span>
              </TextLink>
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
