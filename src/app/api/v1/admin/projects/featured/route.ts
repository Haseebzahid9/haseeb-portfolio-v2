import { revalidateTag } from "next/cache";
import { z } from "zod";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { setFeaturedProjects } from "@/server/services/projects";

const schema = z.object({ ids: z.array(z.uuid()).max(4, "Feature at most 4 projects.") });

/** PUT /api/v1/admin/projects/featured (FR-070): the home page projects, in order. */
export const PUT = adminRoute("admin.projects.featured", async (request) => {
  const body = await parseBody(schema, request);
  await setFeaturedProjects(getDb(), body.ids);
  revalidateTag("projects", "max");
  return ok({ count: body.ids.length });
});
