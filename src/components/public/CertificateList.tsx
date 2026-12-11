import { Reveal } from "@/components/motion/Reveal";
import { CertificateThumb } from "@/components/public/CertificateImage";
import { CertificateMore } from "@/components/public/CertificateMore";
import { TextLink } from "@/components/public/TextLink";
import { CardShell, Chip } from "@/components/ui/Cards";
import { OrgMark } from "@/components/ui/TechLogo";
import { siteImageUrl } from "@/lib/media";
import type { Certificate } from "@/server/services/public-content";

/** Certificate cards in two columns: the picture of the certificate when there is one, and Verify for the issuer's page (FR-117). */
const FIRST_ROW = 2;

function Cards({ items }: { items: Certificate[] }) {
  return (
    <ul className="grid gap-s5 md:grid-cols-2">
      {items.map((item, index) => (
        <li key={item.id} className="flex min-w-0">
          <Reveal className="flex w-full" delay={index * 70}>
            <CardShell className="w-full gap-s4 p-s4 sm:flex-row sm:items-stretch">
              {item.image ? (
                <div className="w-full max-w-60 sm:w-48 sm:max-w-none sm:shrink-0 sm:self-center">
                  <CertificateThumb name={item.name} image={item.image} />
                </div>
              ) : null}
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-s3">
                <div className="flex items-start gap-s3">
                  {item.image && !item.logoBase ? null : (
                    <OrgMark kind="certificate" logoUrl={item.logoBase ? siteImageUrl(item.logoBase) : null} size={40} />
                  )}
                  <h3 className="text-subheading wrap-break-word">{item.name}</h3>
                </div>
                <div className="flex flex-wrap gap-s2">
                  <Chip className="border-transparent bg-accent-wash text-accent-strong">
                    <span translate="no">{item.issuer}</span>
                  </Chip>
                  {item.issueMonth ? <Chip className="tabular">{item.issueMonth.slice(0, 4)}</Chip> : null}
                </div>
                {item.credentialId ? <p className="text-small text-ink-2">Credential ID: {item.credentialId}</p> : null}
                {item.description ? <p className="text-small text-ink-2">{item.description}</p> : null}
                {item.credentialUrl ? (
                  <TextLink href={item.credentialUrl} external>
                    Verify<span className="sr-only">: {item.name}</span>
                  </TextLink>
                ) : null}
              </div>
            </CardShell>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}

/** One row of two certificates, and a pill button for the rest. */
export function CertificateList({ items }: { items: Certificate[] }) {
  if (!items.length) return null;
  const rest = items.slice(FIRST_ROW);
  return (
    <>
      <Cards items={items.slice(0, FIRST_ROW)} />
      {rest.length ? (
        <CertificateMore count={rest.length}>
          <Cards items={rest} />
        </CertificateMore>
      ) : null}
    </>
  );
}
