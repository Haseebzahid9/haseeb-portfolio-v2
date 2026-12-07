import "server-only";
import { randomBytes } from "node:crypto";
import { after, connection, NextResponse, type NextRequest } from "next/server";
import type { ZodType } from "zod";
import { isRecorded } from "@/lib/activity";
import { AppError, BadRequestError, ValidationError } from "@/server/errors";

/** Short id returned in x-request-id and in every error body (API conventions, NFR-036). */
export function newRequestId(): string {
  return `req_${randomBytes(4).toString("hex")}`;
}

/** Structured JSON log line. Never pass message bodies, emails, raw IPs, tokens or passwords (SYSTEM_ARCHITECTURE 15). */
export function logEvent(level: "info" | "warn" | "error", fields: Record<string, unknown>): void {
  const line = JSON.stringify({ level, at: new Date().toISOString(), ...fields });
  if (level === "error") console.error(line);
  else console.log(line);
}

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json({ data }, { status });
}

export function errorResponse(error: unknown, requestId: string): NextResponse {
  if (error instanceof AppError) {
    const body: Record<string, unknown> = { code: error.code, message: error.message, requestId };
    if (error.fields) body.fields = error.fields;
    if (error.details !== undefined) body.details = error.details;
    return NextResponse.json({ error: body }, { status: error.status, headers: error.headers });
  }
  // Anything unexpected: generic message, details only in the server log (SEC-14).
  return NextResponse.json(
    { error: { code: "INTERNAL_ERROR", message: "Something went wrong on my side.", requestId } },
    { status: 500 },
  );
}

/** Writes the admin activity record after the response. It never changes or delays the answer. */
function noteActivity(action: string, request: Request) {
  if (request.method === "GET" || !isRecorded(action)) return;
  const target = new URL(request.url).pathname.replace(/^\/api\/v1\/admin\//, "");
  try {
    after(async () => {
      try {
        const [{ getDb }, { recordActivity }] = await Promise.all([
          import("@/server/db/client"),
          import("@/server/services/activity"),
        ]);
        await recordActivity(getDb(), action, target);
      } catch (error) {
        logEvent("error", { route: "admin.activity", error: error instanceof Error ? error.message : "unknown" });
      }
    });
  } catch {
    // Outside a request (a unit test calling the handler directly) there is nowhere to schedule the write.
  }
}

type Handler = (request: NextRequest, context: { requestId: string }) => Promise<Response>;

/** Wraps a route handler: request id, error mapping, response header, one log line per failure. */
export function withRoute(route: string, handler: Handler) {
  return async (request: NextRequest): Promise<Response> => {
    // Handlers run per request, never during the build's prerender (Cache Components prerenders GET handlers).
    await connection();
    const requestId = newRequestId();
    const started = Date.now();
    try {
      const response = await handler(request, { requestId });
      response.headers.set("x-request-id", requestId);
      if (response.ok) noteActivity(route, request);
      return response;
    } catch (error) {
      const known = error instanceof AppError;
      if (route === "admin.auth.login" && known && (error.status === 401 || error.status === 403)) {
        noteActivity("admin.auth.login_failed", request);
      }
      logEvent(known && error.status < 500 ? "info" : "error", {
        requestId,
        route,
        method: request.method,
        code: known ? error.code : "INTERNAL_ERROR",
        durationMs: Date.now() - started,
        ...(known ? {} : { error: error instanceof Error ? error.message : "unknown" }),
      });
      const response = errorResponse(error, requestId);
      response.headers.set("x-request-id", requestId);
      return response;
    }
  };
}

/** Reads and validates a JSON body with a shared Zod schema (API-05). Failures become 400 or 422. */
export async function parseBody<T>(schema: ZodType<T>, request: Request): Promise<T> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new BadRequestError("The request body must be valid JSON.");
  }
  const result = schema.safeParse(raw);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "body");
    if (!(key in fields)) fields[key] = issue.message;
  }
  throw new ValidationError(fields);
}
