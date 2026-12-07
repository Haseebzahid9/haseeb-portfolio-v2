import { assistantFeedbackSchema } from "@/lib/schemas/assistant";
import { getDb } from "@/server/db/client";
import { ok, parseBody, withRoute } from "@/server/http/envelope";
import { assertSameOrigin } from "@/server/http/guards";
import { setFeedback } from "@/server/services/assistant";

/** POST /api/v1/assistant/feedback: thumbs up or down on one answer (Addendum 02 section 6). */
export const POST = withRoute("assistant.feedback", async (request) => {
  assertSameOrigin(request);
  const body = await parseBody(assistantFeedbackSchema, request);
  await setFeedback(getDb(), body.messageId, body.conversationId, body.value);
  return ok({ saved: true });
});
