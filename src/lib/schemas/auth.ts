import { z } from "zod";

/** Login body (FR-051). Shared by the form and the endpoint. */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .max(254, "Enter a shorter email address.")
    .pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").max(200, "Password is too long."),
  next: z.string().max(300).optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
