import { revalidateTag } from "next/cache";
import { resumeCreateSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { addResume, listResumes } from "@/server/services/resume";

export const GET = adminRoute("admin.resumes.list", async () => ok(await listResumes(getDb())));

/** POST: finalise a resume upload (FR-090). */
export const POST = adminRoute("admin.resumes.create", async (request) => {
  const body = await parseBody(resumeCreateSchema, request);
  const row = await addResume(getDb(), body);
  revalidateTag("settings", "max");
  return ok(row, 201);
});
