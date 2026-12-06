import "server-only";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { desc, eq, ne } from "drizzle-orm";
import type { Database } from "@/server/db/client";
import { resumes } from "@/server/db/schema";
import { PDF_MAX_BYTES } from "@/lib/schemas/admin";
import { getEnv } from "@/server/env";
import { BadRequestError, ConflictError, NotFoundError, PayloadTooLargeError, UnsupportedMediaError } from "@/server/errors";
import { sniff } from "@/server/services/media";
import { getStorage } from "@/server/storage";

export const RESUME_BUCKET = "resumes";
const SIGNED_SECONDS = 10 * 60; // FR-116a

export async function readCurrentResume(db: Database) {
  const [row] = await db.select().from(resumes).where(eq(resumes.isCurrent, true));
  return row ?? null;
}

/** A 10-minute signed URL for the private resume bucket. With `download`, the browser saves it under that name. */
export async function signResume(path: string, download?: string): Promise<string | null> {
  const env = getEnv();
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
  const { data, error } = await supabase.storage
    .from(RESUME_BUCKET)
    .createSignedUrl(path, SIGNED_SECONDS, download ? { download } : undefined);
  return error || !data ? null : data.signedUrl;
}

/* ---------- Admin (FR-090 to FR-092) ---------- */


export async function listResumes(db: Database) {
  return db.select().from(resumes).orderBy(desc(resumes.uploadedAt));
}

/** Step 2 of a resume upload: verify it is really a PDF, move it to its permanent path, record it. */
export async function addResume(
  db: Database,
  input: { stagingPath: string; label: string; downloadFilename?: string; makeCurrent: boolean },
) {
  const storage = getStorage().from(RESUME_BUCKET);
  const { data, error } = await storage.download(input.stagingPath);
  if (error || !data) throw new BadRequestError("The uploaded file was not found. Upload it again.");
  if (data.size > PDF_MAX_BYTES) throw new PayloadTooLargeError("The resume must be 5 MB or smaller.");
  const bytes = Buffer.from(await data.arrayBuffer());
  if (sniff(bytes) !== "pdf") throw new UnsupportedMediaError("This file is not a PDF.");

  const id = randomUUID();
  const path = `resumes/${id}.pdf`;
  const put = await storage.upload(path, bytes, { contentType: "application/pdf", upsert: false });
  if (put.error) throw new BadRequestError("Could not store the resume. Try again.");
  await storage.remove([input.stagingPath]);

  return db.transaction(async (tx) => {
    if (input.makeCurrent) await tx.update(resumes).set({ isCurrent: false }).where(eq(resumes.isCurrent, true));
    const [row] = await tx
      .insert(resumes)
      .values({
        id,
        label: input.label,
        storagePath: path,
        byteSize: bytes.length,
        downloadFilename: input.downloadFilename ?? "Haseeb-Raza-Resume.pdf",
        isCurrent: input.makeCurrent,
      })
      .returning();
    return row;
  });
}

/** Swaps the current flag in one transaction, so there is never more or fewer than one current version (FR-091). */
export async function makeCurrent(db: Database, id: string) {
  await db.transaction(async (tx) => {
    const [row] = await tx.select({ id: resumes.id }).from(resumes).where(eq(resumes.id, id));
    if (!row) throw new NotFoundError("Resume not found.");
    await tx.update(resumes).set({ isCurrent: false }).where(ne(resumes.id, id));
    await tx.update(resumes).set({ isCurrent: true }).where(eq(resumes.id, id));
  });
}

export async function deleteResume(db: Database, id: string) {
  const [row] = await db.select().from(resumes).where(eq(resumes.id, id));
  if (!row) throw new NotFoundError("Resume not found.");
  if (row.isCurrent) throw new ConflictError("This is the current resume. Make another one current first.");
  await db.delete(resumes).where(eq(resumes.id, id));
  await getStorage().from(RESUME_BUCKET).remove([row.storagePath]);
}

