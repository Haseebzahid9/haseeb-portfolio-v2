import { connection, NextResponse } from "next/server";
import { getDb } from "@/server/db/client";
import { readCurrentResume, signResume } from "@/server/services/resume";

/** GET /resume/download (FR-116a, FR-042, FR-043): 302 to a short-lived signed URL, never a storage URL on the site. */
export async function GET() {
  await connection();
  const notFound = () => new NextResponse("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
  if (!process.env.DATABASE_URL || process.env.CONTENT_FALLBACK === "empty") {
    return NextResponse.redirect(new URL("/resume/file", process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"), 302);
  }
  const resume = await readCurrentResume(getDb()).catch(() => null);
  if (!resume) return notFound();
  const url = await signResume(resume.storagePath, resume.downloadFilename);
  if (!url) return notFound();
  return NextResponse.redirect(url, { status: 302, headers: { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" } });
}
