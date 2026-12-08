import { z } from "zod";

/** The shortest new password the admin accepts (SEC-01). */
export const PASSWORD_MIN = 14;

const current = z.string().min(1, "Enter your current password.").max(200, "Password is too long.");

export const passwordCodeSchema = z.object({ currentPassword: current });

export const passwordChangeSchema = z
  .object({
    currentPassword: current,
    code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code from the email."),
    newPassword: z.string().min(PASSWORD_MIN, `Use at least ${PASSWORD_MIN} characters.`).max(200, "Password is too long."),
    confirmPassword: z.string().max(200),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "The two new passwords do not match." })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: "Choose a password you are not using now." });

export const avatarSchema = z.object({ stagingPath: z.string().regex(/^uploads\/[0-9a-f-]{36}$/) });
