import { z } from "zod";

/**
 * Admin bodies for experience, education, skill categories, skills and certificates (FR-073 to FR-077, FR-117).
 * Blank text means "not set". Months travel as YYYY-MM and are stored as the first of the month.
 */
const blankToNull = (v: unknown) => (typeof v === "string" && v.trim() === "" ? null : v);
const optText = (max: number, what: string) =>
  z.preprocess(blankToNull, z.string().trim().max(max, `${what} must be ${max} characters or fewer.`).nullable().optional());
const reqText = (max: number, what: string) =>
  z.string().trim().min(1, `Enter ${what.toLowerCase()}.`).max(max, `${what} must be ${max} characters or fewer.`);
const httpsUrl = z.preprocess(
  blankToNull,
  z.string().trim().regex(/^https:\/\/\S+$/, "Use a full https:// address.").max(300).nullable().optional(),
);
const month = (what: string) =>
  z.preprocess(blankToNull, z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, `${what}: use YYYY-MM, for example 2026-06.`).nullable().optional());
const year = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z.number().int("Use a whole year.").min(1990, "Use a year from 1990.").max(2100, "Use a year before 2100.").nullable(),
);
const visible = z.boolean().default(true);
const stamp = z.string().nullable().optional();

export const experienceBody = z
  .object({
    role: reqText(120, "The role"),
    organisation: reqText(120, "The organisation"),
    organisationUrl: httpsUrl,
    employmentType: z.enum(["internship", "part_time", "full_time", "freelance", "volunteer"]),
    location: optText(80, "The location"),
    locationType: z.preprocess(blankToNull, z.enum(["on_site", "remote", "hybrid"]).nullable().optional()),
    startMonth: month("Start"),
    endMonth: month("End"),
    isCurrent: z.boolean().default(false),
    descriptionMd: z.string().max(1500, "The description must be 1,500 characters or fewer.").default(""),
    skillIds: z.array(z.uuid()).max(20).default([]),
    isVisible: visible,
    expectedUpdatedAt: stamp,
  })
  .superRefine((v, ctx) => {
    if (!v.startMonth) ctx.addIssue({ code: "custom", path: ["startMonth"], message: "Enter the start month." });
    if (!v.isCurrent && !v.endMonth) ctx.addIssue({ code: "custom", path: ["endMonth"], message: "Enter the end month, or tick current role." });
    if (!v.isCurrent && v.startMonth && v.endMonth && v.endMonth < v.startMonth) {
      ctx.addIssue({ code: "custom", path: ["endMonth"], message: "The end cannot be before the start." });
    }
  });

export const educationBody = z
  .object({
    degree: reqText(120, "The degree"),
    field: optText(120, "The field"),
    institution: reqText(160, "The institution"),
    institutionUrl: httpsUrl,
    startYear: year,
    endYear: year.optional(),
    isExpected: z.boolean().default(false),
    coursework: z.array(z.string().trim().min(1).max(80, "Each course must be 80 characters or fewer.")).max(15, "List 15 courses at most.").default([]),
    descriptionMd: z.string().max(1000, "The description must be 1,000 characters or fewer.").default(""),
    isVisible: visible,
    expectedUpdatedAt: stamp,
  })
  .superRefine((v, ctx) => {
    if (v.startYear == null) ctx.addIssue({ code: "custom", path: ["startYear"], message: "Enter the start year." });
    if (v.startYear != null && v.endYear != null && v.endYear < v.startYear) {
      ctx.addIssue({ code: "custom", path: ["endYear"], message: "The end cannot be before the start." });
    }
  });

export const certificationBody = z.object({
  name: reqText(120, "The name"),
  issuer: reqText(120, "The issuer"),
  issueMonth: month("Issued"),
  credentialId: optText(80, "The credential ID"),
  credentialUrl: httpsUrl,
  description: optText(300, "The description"),
  isVisible: visible,
  expectedUpdatedAt: stamp,
});

const slug = z.preprocess(
  blankToNull,
  z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.").max(60).nullable().optional(),
);

export const skillCategoryBody = z.object({ name: reqText(60, "The name"), slug, isVisible: visible });

export const skillBody = z.object({
  name: reqText(60, "The name"),
  slug,
  categoryId: z.uuid("Choose a category."),
  url: httpsUrl,
  isVisible: visible,
});

export const orderBody = z.object({ ids: z.array(z.uuid()).min(1).max(500) });

export const contentResources = ["experience", "education", "certifications", "skill-categories", "skills"] as const;
export type ContentResource = (typeof contentResources)[number];

export const contentBodies = {
  experience: experienceBody,
  education: educationBody,
  certifications: certificationBody,
  "skill-categories": skillCategoryBody,
  skills: skillBody,
} as const;
