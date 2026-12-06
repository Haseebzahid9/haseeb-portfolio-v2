import { z } from "zod";
import { messagePatchSchema } from "@/lib/schemas/admin";
import { requireAdmin } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { NotFoundError } from "@/server/errors";
import { ok, parseBody, withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";
import { deleteMessage, readMessage, updateMessage } from "@/server/services/admin-messages";

const idSchema = z.uuid();
const idOf = async (context: { params: Promise<{ id: string }> }) => {
  const parsed = idSchema.safeParse((await context.params).id);
  if (!parsed.success) throw new NotFoundError("Message not found.");
  return parsed.data;
};

/** GET /api/v1/admin/messages/{id}: the message, marked read (FR-081). */
export const GET = (request: Request, context: { params: Promise<{ id: string }> }) =>
  withRoute("admin.messages.get", async () => {
    await requireAdmin();
    return ok(await readMessage(getDb(), await idOf(context)));
  })(request as never);

/** PATCH: status and keep flag (FR-082). */
export const PATCH = (request: Request, context: { params: Promise<{ id: string }> }) =>
  withRoute("admin.messages.patch", async () => {
    await requireAdmin();
    assertSameOrigin(request);
    const patch = await parseBody(messagePatchSchema, request);
    await updateMessage(getDb(), await idOf(context), patch);
    return ok({ updated: true });
  })(request as never);

/** DELETE: remove one message (FR-083). */
export const DELETE = (request: Request, context: { params: Promise<{ id: string }> }) =>
  withRoute("admin.messages.delete", async () => {
    await requireAdmin();
    assertSameOrigin(request);
    await deleteMessage(getDb(), await idOf(context));
    return ok({ deleted: true });
  })(request as never);
