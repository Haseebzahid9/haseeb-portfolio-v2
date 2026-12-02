import { z } from "zod";

/**
 * Shapes of the site_settings values the public pages read (DATABASE_SCHEMA 3.12, FR-086 to FR-088).
 * Every field is optional: a fact the owner has not confirmed is simply absent and shows as [TBD].
 */
const text = (max: number) => z.string().trim().min(1).max(max).optional();
const httpsUrl = z.url({ protocol: /^https$/ });

export const identitySchema = z.object({
  displayName: text(80),
  roleStatement: text(160),
  supportingText: text(400),
  intro: text(600),
  bioMd: text(4000),
  programme: text(120),
  institution: text(160),
  graduationYear: z.number().int().min(1990).max(2100).optional(),
  location: text(80),
});

export const availabilitySchema = z.object({
  state: z.enum(["internships", "junior", "freelance", "not_looking"]),
  detail: text(80),
  availableFrom: z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
    .optional(),
});

export const currentlySchema = z.object({
  items: z.array(z.object({ text: z.string().trim().min(1).max(120), url: httpsUrl.optional() })).max(5),
  updatedAt: z.iso.date(),
});

export const contactSchema = z.object({
  publicEmail: z.email().max(254).optional(),
  sentence: text(300),
});

export const socialSchema = z.object({
  github: httpsUrl.optional(),
  linkedin: httpsUrl.optional(),
});

export const certificationsSchema = z.object({
  items: z.array(
    z.object({
      name: z.string().trim().min(1).max(160),
      issuer: z.string().trim().min(1).max(160),
      year: z.number().int().min(1990).max(2100).optional(),
      url: httpsUrl.optional(),
    }),
  ),
});

export const colophonSchema = z.object({ bodyMd: text(2000) });

export const publicSettingSchemas = {
  identity: identitySchema,
  availability: availabilitySchema,
  currently: currentlySchema,
  contact: contactSchema,
  social: socialSchema,
  certifications: certificationsSchema,
  colophon: colophonSchema,
} as const;

export type PublicSettings = {
  [K in keyof typeof publicSettingSchemas]?: z.infer<(typeof publicSettingSchemas)[K]>;
};
