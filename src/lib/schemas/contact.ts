import { z } from "zod";

export const enquiryTypes = ["job", "freelance", "collaboration", "other"] as const;

export const enquiryLabels: Record<(typeof enquiryTypes)[number], string> = {
  job: "Job or internship",
  freelance: "Freelance project",
  collaboration: "Collaboration",
  other: "Something else",
};

/** Shared by the form and the endpoint, so both reject the same input (FR-031, FR-033). */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name (at least 2 characters).").max(100, "Keep the name under 100 characters."),
  email: z.email("Enter a valid email address.").max(254, "Keep the email under 254 characters."),
  enquiryType: z.enum(enquiryTypes).optional().or(z.literal("").transform(() => undefined)),
  company: z.string().trim().max(120, "Keep the company under 120 characters.").optional(),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(4000, "Keep the message under 4,000 characters."),
  /** Honeypot (FR-035): real visitors never see or fill it. */
  website: z.string().max(500).optional(),
  turnstileToken: z.string().max(4096).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
