import { z } from "zod";
import { adminRoute } from "@/server/http/admin-route";
import { ok, parseBody } from "@/server/http/envelope";
import { renderMarkdown } from "@/server/services/markdown";

const schema = z.object({ markdown: z.string().max(20_000, "That is too long to preview.") });

/** POST /api/v1/admin/preview: the owner's Markdown, sanitised exactly as the public page does it (SEC-09). */
export const POST = adminRoute("admin.preview", async (request) => {
  const body = await parseBody(schema, request);
  return ok({ blocks: await renderMarkdown(body.markdown) });
});
