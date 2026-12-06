import { z } from "zod";
import { categoryLabels } from "@/lib/projects";
import { sectionTypes } from "@/lib/sections";

export const messagePatchSchema = z
  .object({ status: z.enum(["unread", "read", "archived"]).optional(), keep: z.boolean().optional() })
  .refine((v) => v.status !== undefined || v.keep !== undefined, "Nothing to change.");

export type MessagePatch = z.infer<typeof messagePatchSchema>;

/** An optional text field: blank means "not set". */
const optionalText = (max: number, what = "This field") =>
  z
    .string()
    .trim()
    .max(max, `${what} must be ${max} characters or fewer.`)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const optionalUrl = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .refine((v) => v == null || /^https:\/\/\S+$/.test(v), "Use a full https:// address.");

const optionalDate = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional()
  .refine((v) => v == null || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use the date format YYYY-MM-DD.");

export const slugSchema = z
  .string()
  .trim()
  .min(3, "The address needs at least 3 characters.")
  .max(80, "The address can be 80 characters at most.")
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.");

export const projectStatuses = ["shipped", "in_progress", "prototype", "coursework", "archived"] as const;

/** FR-061. `expectedUpdatedAt` guards against saving over a newer version (optimistic concurrency). */
export const projectPatchSchema = z.object({
  expectedUpdatedAt: z.string().min(1),
  title: z.string().trim().min(1, "Enter a title.").max(120, "Keep the title under 120 characters.").optional(),
  slug: slugSchema.optional(),
  summary: optionalText(200, "The summary"),
  category: z.enum(Object.keys(categoryLabels) as [string, ...string[]]).optional(),
  status: z
    .enum(projectStatuses)
    .or(z.literal("").transform(() => null))
    .nullable()
    .optional(),
  role: optionalText(120, "The role"),
  teamSize: z
    .union([z.number().int().min(1).max(50), z.literal("").transform(() => null), z.null()])
    .optional(),
  periodStart: optionalDate,
  periodEnd: optionalDate,
  isOngoing: z.boolean().optional(),
  repoUrl: optionalUrl,
  demoUrl: optionalUrl,
  linksNote: optionalText(200, "The note"),
  seoTitle: optionalText(60, "The SEO title"),
  seoDescription: optionalText(160, "The SEO description"),
});
export type ProjectPatch = z.infer<typeof projectPatchSchema>;

export const projectCreateSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(120, "Keep the title under 120 characters."),
});

export const sectionsPutSchema = z.object({
  expectedUpdatedAt: z.string().min(1),
  items: z
    .array(
      z.object({
        type: z.enum(sectionTypes),
        heading: optionalText(120, "The heading"),
        bodyMd: z.string().max(20000, "A section can be 20,000 characters at most."),
        isVisible: z.boolean().default(true),
      }),
    )
    .max(30, "A case study can have 30 sections at most."),
});

export const skillsPutSchema = z.object({
  items: z.array(z.object({ skillId: z.uuid(), isPrimary: z.boolean() })).max(12, "Pick 12 technologies at most."),
});

export const projectDeleteSchema = z.object({ confirmTitle: z.string() });
