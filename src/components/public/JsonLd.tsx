import { jsonLd } from "@/lib/seo";

/** Structured data (FR-095). A data block, not a script that runs, so the CSP does not need to allow it. */
export function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />;
}
