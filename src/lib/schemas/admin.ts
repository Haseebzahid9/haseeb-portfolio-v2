import { z } from "zod";
import { imageMediaKinds } from "@/lib/media";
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

/* ---------- Uploads (FR-064, FR-065, FR-090) ---------- */

export const IMAGE_MAX_BYTES = 8 * 1024 * 1024;
export const PDF_MAX_BYTES = 5 * 1024 * 1024;
export const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;

export const uploadRequestSchema = z.object({
  purpose: z.enum(["project-media", "resume", "demo-video"]),
  filename: z.string().trim().min(1).max(200),
  contentType: z.string().max(100),
  byteSize: z.number().int().positive(),
});

const mediaKindEnum = z.enum(imageMediaKinds);

export const annotationSchema = z.object({
  n: z.number().int().min(1).max(6),
  x: z.number().min(0, "x must be between 0 and 1").max(1, "x must be between 0 and 1"),
  y: z.number().min(0, "y must be between 0 and 1").max(1, "y must be between 0 and 1"),
  note: z.string().trim().min(1, "Write the note.").max(300, "Keep notes under 300 characters."),
});

export const mediaCreateSchema = z
  .object({
    stagingPath: z.string().regex(/^uploads\/[0-9a-f-]{36}$/, "Upload the file first."),
    kind: mediaKindEnum,
    alt: optionalText(250, "The description"),
    isDecorative: z.boolean().default(false),
    caption: optionalText(300, "The caption"),
  })
  .refine((v) => v.isDecorative || (v.alt ?? "").length > 0, {
    path: ["alt"],
    message: "Describe the image, or mark it decorative.",
  });

export const mediaPatchSchema = z.object({
  kind: mediaKindEnum.optional(),
  alt: optionalText(250, "The description"),
  isDecorative: z.boolean().optional(),
  caption: optionalText(300, "The caption"),
  longDescription: optionalText(4000, "The long description"),
  annotations: z.array(annotationSchema).max(6, "Six notes at most.").optional(),
  makeCover: z.boolean().optional(),
});

export const resumeCreateSchema = z.object({
  stagingPath: z.string().regex(/^staging\/[0-9a-f-]{36}\.pdf$/, "Upload the file first."),
  label: z.string().trim().min(1, "Enter a label.").max(80, "Keep the label under 80 characters."),
  downloadFilename: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9._-]{1,100}\.pdf$/, "Use letters, numbers, dots, hyphens and end with .pdf")
    .optional(),
  makeCurrent: z.boolean().default(true),
});

const staged = z.string().regex(/^uploads\/[0-9a-f-]{36}$/, "Upload the file first.");

export const imageTargets = ["portrait", "experience-logo", "education-logo", "certificate-logo", "certificate-image", "skill-logo"] as const;
export type ImageTarget = (typeof imageTargets)[number];

export const siteImageSchema = z
  .object({ target: z.enum(imageTargets), id: z.uuid().optional(), stagingPath: staged, alt: optionalText(250, "The description") })
  .refine((v) => v.target === "portrait" || v.id, { path: ["id"], message: "Which item?" })
  .refine((v) => v.target !== "certificate-image" || (v.alt ?? "").length > 0, { path: ["alt"], message: "Describe the image." });

export const siteImageDeleteSchema = z
  .object({ target: z.enum(imageTargets), id: z.uuid().optional() })
  .refine((v) => v.target === "portrait" || v.id, { path: ["id"], message: "Which item?" });

export const demoVideoSchema = z.object({
  stagingPath: staged,
  width: z.number().int().min(1).max(6000),
  height: z.number().int().min(1).max(6000),
  alt: z.string().trim().min(1, "Say what the video shows.").max(250, "Keep the description under 250 characters."),
});
