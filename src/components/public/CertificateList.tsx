import { CertificateImage } from "@/components/public/CertificateImage";
import { TextLink } from "@/components/public/TextLink";
import { siteImageUrl } from "@/lib/media";
import { TechMark } from "@/components/ui/TechLogo";
import type { Certificate } from "@/server/services/public-content";

/**
 * Certificates as a two-column list with the issuer's mark and a View button for the image (Addendum 02 section 5.8,
 * FR-117).
 */
export function CertificateList({ items }: { items: Certificate[] }) {
  if (!items.length) return null;
  return (
    <ul className="grid md:grid-cols-2 md:gap-x-s7">
      {items.map((item) => (
        <li key={item.id} className="flex min-w-0 gap-s4 border-t border-rule py-s5">
          <TechMark name={item.issuer} logoUrl={item.logoBase ? siteImageUrl(item.logoBase) : null} size={40} className="text-ink-2" />
          <div className="flex min-w-0 flex-col gap-s2">
            <h3 className="text-subheading wrap-break-word">{item.name}</h3>
            <p className="text-small text-ink-2">
              <span translate="no">{item.issuer}</span>
              {item.issueMonth ? <span className="tabular">, {item.issueMonth.slice(0, 4)}</span> : null}
            </p>
            {item.credentialId ? <p className="text-small text-ink-2">Credential ID: {item.credentialId}</p> : null}
            {item.description ? <p className="text-body">{item.description}</p> : null}
            {item.image ? <CertificateImage name={item.name} image={item.image} /> : null}
            {item.credentialUrl ? (
              <p className="text-small">
                <TextLink href={item.credentialUrl} external>
                  Verify<span className="sr-only">: {item.name}</span>
                </TextLink>
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
