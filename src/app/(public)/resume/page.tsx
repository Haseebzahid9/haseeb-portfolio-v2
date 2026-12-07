import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Button } from "@/components/public/Button";
import { ResumeViewer } from "@/components/public/ResumeViewer";
import { Skeleton } from "@/components/ui/Skeleton";
import { monthRange } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { getDb } from "@/server/db/client";
import { readCurrentResume, signResume } from "@/server/services/resume";

export const metadata: Metadata = pageMetadata({
  title: "Resume of Haseeb Raza",
  description: "The current CV of Haseeb Raza, to read here or download as a PDF.",
  path: "/resume",
});

/** The CV page (FR-116). The signed URL is made per request, so this part is never cached. */
async function Resume() {
  await connection();
  const local = !process.env.DATABASE_URL || process.env.CONTENT_FALLBACK === "empty";
  const resume = local ? null : await readCurrentResume(getDb()).catch(() => null);
  const url = local ? "/resume/file" : resume ? await signResume(resume.storagePath) : null;
  if (!url || (!local && !resume)) {
    return (
      <div className="container-page pt-s7 md:pt-s9">
        <h1 className="text-title">Resume</h1>
        <p className="mt-s5 pb-s8">The resume is not available right now.</p>
      </div>
    );
  }
  const month = (resume?.uploadedAt ?? new Date()).toISOString().slice(0, 7);
  return (
    <div className="container-page pt-s7 pb-s8 md:pt-s9 lg:pb-s9">
      <h1 className="text-title">Resume</h1>
      {resume ? <p className="mt-s3 text-body text-ink-2">Last updated {monthRange(month, null, false)}</p> : null}
      <p className="mt-s5 flex flex-wrap gap-s3">
        <Button href="/resume/download">Download PDF</Button>
        <Button variant="outline" href={url} target="_blank" rel="noopener noreferrer">
          Open in new tab
        </Button>
      </p>
      <a href="/resume/download" className="sr-only focus:not-sr-only">
        Download the resume as PDF
      </a>
      <div className="mt-s7">
        <ResumeViewer url={url} />
      </div>
    </div>
  );
}

export default function ResumePage() {
  return (
    <Suspense
      fallback={
        <div className="container-page pt-s7 pb-s8 md:pt-s9" aria-busy="true">
          <h1 className="text-title">Resume</h1>
          <Skeleton className="mt-s7 aspect-[1/1.414] w-full max-w-reading" />
        </div>
      }
    >
      <Resume />
    </Suspense>
  );
}
