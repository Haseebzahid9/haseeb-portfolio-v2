import "server-only";
import { getEnv } from "@/server/env";
import { assertSameOriginFor } from "./origin";

/** Origin must equal the site origin on every non-GET admin request (SEC-05, API section 2). */
export function assertSameOrigin(request: Request): void {
  assertSameOriginFor(request, getEnv().NEXT_PUBLIC_SITE_URL);
}
