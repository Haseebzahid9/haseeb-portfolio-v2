import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
import { getMarkdown } from "@/server/content";

/** Privacy and terms: the owner's Markdown with its "Last updated" date (Addendum 02 sections 5.10 and 2, rows 26, 27). */
export async function LegalPage({
  title,
  body,
  updatedAt,
  children,
}: {
  title: string;
  body?: string;
  updatedAt?: string;
  children?: ReactNode;
}) {
  const blocks = body ? await getMarkdown(body) : [];
  return (
    <div className="container-page pt-s7 pb-s8 md:pt-s9 lg:pb-s9">
      <h1 className="text-title">{title}</h1>
      {updatedAt ? (
        <p className="mt-s3 text-small text-ink-2">
          Last updated <time dateTime={updatedAt}>{formatDate(updatedAt)}</time>
        </p>
      ) : null}
      <div className="mt-s7 flex flex-col gap-s4">
        {/* Sanitised on the server against an allow-list (SEC-09). */}
        {blocks.map((block, index) =>
          block.type === "media" ? null : (
            <div key={index} className="prose-body" dangerouslySetInnerHTML={{ __html: block.html.replace(/<(\/?)h3/g, "<$1h2") }} />
          ),
        )}
      </div>
      {children}
    </div>
  );
}
