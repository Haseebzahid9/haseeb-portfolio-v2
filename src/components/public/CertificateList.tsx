import { CertificateImage } from "@/components/public/CertificateImage";
import { TextLink } from "@/components/public/TextLink";
import { CardShell } from "@/components/ui/Cards";
import { OrgMark } from "@/components/ui/TechLogo";
import { siteImageUrl } from "@/lib/media";
import type { Certificate } from "@/server/services/public-content";

/** Certificate cards in two columns, with View for the image and Verify for the issuer's page (FR-117). */
export function CertificateList({ items }: { items: Certificate[] }) {
  if (!items.length) return null;
  return (
    <ul className="grid gap-s5 md:grid-cols-2">
      {items.map((item) => (
        <li key={item.id} className="flex min-w-0">
          <CardShell className="w-full">
            <div className="flex items-start gap-s4">
              <OrgMark kind="certificate" logoUrl={item.logoBase ? siteImageUrl(item.logoBase) : null} size={40} />
              <div className="min-w-0">
                <h3 className="text-subheading wrap-break-word">{item.name}</h3>
                <p className="text-small text-ink-2">
                  <span translate="no">{item.issuer}</span>
                  {item.issueMonth ? <span className="tabular">, {item.issueMonth.slice(0, 4)}</span> : null}
                </p>
              </div>
            </div>
            {item.credentialId ? <p className="text-small text-ink-2">Credential ID: {item.credentialId}</p> : null}
            {item.description ? <p className="text-body">{item.description}</p> : null}
            {item.image || item.credentialUrl ? (
              <div className="mt-auto flex flex-wrap items-center gap-s4 border-t border-rule pt-s4">
                {item.image ? <CertificateImage name={item.name} image={item.image} /> : null}
                {item.credentialUrl ? (
                  <TextLink href={item.credentialUrl} external>
                    Verify<span className="sr-only">: {item.name}</span>
                  </TextLink>
                ) : null}
              </div>
            ) : null}
          </CardShell>
        </li>
      ))}
    </ul>
  );
}
