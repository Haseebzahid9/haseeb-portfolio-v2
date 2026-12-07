import { z } from "zod";

/** Limits from FR-102 and API specification 6.9. */
export const MAX_QUESTION = 500;
export const MAX_HISTORY = 6;

export const assistantRequestSchema = z.object({
  question: z.string().trim().min(1, "Ask a question.").max(MAX_QUESTION, "Keep the question under 500 characters."),
  conversationId: z.uuid(),
  history: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(1500) }))
    .max(MAX_HISTORY)
    .default([]),
});

export const assistantFeedbackSchema = z.object({
  messageId: z.uuid(),
  conversationId: z.uuid(),
  value: z.union([z.literal(1), z.literal(-1)]),
});

export type AssistantSource = { title: string; url: string };
export type AssistantTurn = { role: "user" | "assistant"; content: string };
