import { revalidateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { NotFoundError } from "@/server/errors";
import { ok, withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";
import { setPublication } from "@/server/services/projects";

/** POST /api/v1/admin/projects/{id}/publish (FR-066, FR-068). Revalidates the public pages that show projects. */
export const POST = (request: Request, context: { params: Promise<{ id: string }> }) =>
  withRoute("admin.projects.publish", async () => {
    await requireAdmin();
    assertSameOrigin(request);
    const id = z.uuid().safeParse((await context.params).id);
    if (!id.success) throw new NotFoundError("Project not found.");
    const { slug } = await setPublication(getDb(), id.data, "published");
    for (const tag of ["projects", `project:${slug}`]) revalidateTag(tag, "max");
    return ok({ slug });
  })(request as never);
