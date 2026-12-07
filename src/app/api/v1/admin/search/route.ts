import { searchSchema } from "@/lib/schemas/admin-tools";
import { getDb } from "@/server/db/client";
import { adminRoute } from "@/server/http/admin-route";
import { ok } from "@/server/http/envelope";
import { adminSearch } from "@/server/services/admin-search";

/** GET /api/v1/admin/search?q=: content and messages by name, for the command palette. */
export const GET = adminRoute("admin.search", async (request) => {
  const parsed = searchSchema.safeParse({ q: new URL(request.url).searchParams.get("q") ?? "" });
  return ok({ hits: parsed.success ? await adminSearch(getDb(), parsed.data.q) : [] });
});
