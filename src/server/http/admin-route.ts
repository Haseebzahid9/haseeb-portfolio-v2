import "server-only";
import { z } from "zod";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { NotFoundError } from "@/server/errors";
import { withRoute } from "./envelope";
import { assertSameOrigin } from "./guards";

type Context<P extends string> = { params: Promise<Record<P, string>> };

/**
 * Admin route handler: requireAdmin() first, the Origin check on every change (SEC-02, SEC-05), then the
 * handler with the request and its awaited params. Keeps each route to guards, Zod, service, response.
 */
export function adminRoute<P extends string = never>(
  name: string,
  handler: (request: Request, params: Record<P, string>) => Promise<Response>,
) {
  return (request: Request, context: Context<P>) =>
    withRoute(name, async () => {
      await requireAdmin();
      if (request.method !== "GET") assertSameOrigin(request);
      return handler(request, await context.params);
    })(request as never);
}

export const uuidOr404 = (value: string, what = "Item"): string => {
  const parsed = z.uuid().safeParse(value);
  if (!parsed.success) throw new NotFoundError(`${what} not found.`);
  return parsed.data;
};
