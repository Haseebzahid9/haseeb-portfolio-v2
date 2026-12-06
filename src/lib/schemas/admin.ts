import { z } from "zod";

export const messagePatchSchema = z
  .object({ status: z.enum(["unread", "read", "archived"]).optional(), keep: z.boolean().optional() })
  .refine((v) => v.status !== undefined || v.keep !== undefined, "Nothing to change.");

export type MessagePatch = z.infer<typeof messagePatchSchema>;
