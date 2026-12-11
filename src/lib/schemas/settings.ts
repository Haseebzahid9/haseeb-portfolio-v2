import { z } from "zod";

/**
 * Shapes of the site_settings values the public pages read (DATABASE_SCHEMA 3.12, Addendum 01 section 9).
 * Facts the owner has not supplied are simply absent and show as [TBD]. Zod drops unknown keys, so private
 * fields such as the notification email never leave the server.
 */
const text = (max: number) => z.string().trim().min(1).max(max).optional();
const httpsUrl = z.url({ protocol: /^https$/ });

export const identitySchema = z.object({
  displayName: text(80),
  /** The hero statement. */
  roleStatement: text(160),
  /** One paragraph under the hero statement. */
  heroIntro: text(400),
  /** Short About text on the home page. */
  intro: text(600),
  bioMd: text(4000),
  programme: text(120),
  institution: text(160),
  graduationYear: z.number().int().min(1990).max(2100).optional(),
  location: text(80),
  /** Spoken languages, for example "Urdu (native)". */
  languages: z.array(z.string().trim().min(1).max(60)).max(8).optional(),
  softSkills: z.array(z.string().trim().min(1).max(60)).max(8).optional(),
  /** About page: the four areas of expertise, the compact toolkit and what is in progress now. */
  expertise: z
    .array(z.object({ title: z.string().trim().min(1).max(60), text: z.string().trim().min(1).max(240) }))
    .max(4)
    .optional(),
  toolkit: z.array(z.string().trim().min(1).max(40)).max(16).optional(),
  focus: z
    .array(z.object({ label: z.string().trim().min(1).max(30), text: z.string().trim().min(1).max(160) }))
    .max(3)
    .optional(),
  /** Societies and leadership roles. */
  activities: z
    .array(z.object({ role: z.string().trim().min(1).max(60), organisation: z.string().trim().min(1).max(120) }))
    .max(8)
    .optional(),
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
  replyTimeText: text(120),
});

export const socialPlatforms = ["github", "linkedin", "instagram", "facebook", "email", "website", "x", "other"] as const;

export const socialSchema = z.object({
  items: z
    .array(
      z.object({
        platform: z.enum(socialPlatforms),
        label: z.string().trim().min(1).max(40),
        url: z.union([httpsUrl, z.string().regex(/^mailto:[^\s]+@[^\s]+$/)]),
        visible: z.boolean(),
      }),
    )
    .max(10),
});

export const footerSchema = z.object({
  heading: text(80),
  roleLine: text(160),
  locationLine: text(80),
  showNav: z.boolean(),
  showCvLink: z.boolean(),
});

export const navKeys = ["home", "about", "projects", "experience", "certificates", "resume", "contact"] as const;
export type NavKey = (typeof navKeys)[number];

export const navigationSchema = z.object({
  items: z.array(z.object({ key: z.enum(navKeys), label: z.string().trim().min(1).max(20), visible: z.boolean() })),
});

export const sectionKeys = [
  "projects",
  "about",
  "experience",
  "education",
  "technologies",
  "certificates",
  "currently",
] as const;
export type SectionKey = (typeof sectionKeys)[number];

export const homeSectionsSchema = z.object({
  order: z.array(z.enum(sectionKeys)),
  sections: z.partialRecord(
    z.enum(sectionKeys),
    z.object({ visible: z.boolean(), heading: z.string().trim().min(1).max(60), intro: text(160) }),
  ),
});

export const systemMessagesSchema = z.object({ notFound: text(120), error: text(120) });
/** The privacy page (Markdown) and the short note shown beside the contact form. */
export const privacySchema = z.object({ contactNote: text(600), bodyMd: text(12000), updatedAt: z.iso.date().optional() });
export const termsSchema = z.object({ bodyMd: text(12000), updatedAt: z.iso.date().optional() });
export const colophonSchema = z.object({ bodyMd: text(2000) });
/** The leader-line labels around the portrait (Addendum 02 section 5.3). */
export const heroLabelsSchema = z.object({ items: z.array(z.object({ text: z.string().trim().min(1).max(60) })).max(4) });

export const defaultSuggestedQuestions = [
  "What has Haseeb built with Python?",
  "Tell me about the computer vision project",
  "Which internships has he done?",
  "How can I contact him?",
];

/** The portfolio guide (Addendum 02 section 6). Off until the owner switches it on. */
export const assistantSchema = z.object({
  enabled: z.boolean().default(false),
  suggestedQuestions: z.array(z.object({ text: z.string().trim().min(1).max(120) })).max(4).default([]),
});
/** The daily cap on questions from all visitors together is private. */
export const assistantAdminSchema = assistantSchema.extend({
  dailyCap: z.number().int().min(1).max(5000).default(200),
});

/** Set by the portrait upload, not by a form. */
export const portraitSchema = z.object({ base: z.string().regex(/^portrait\/[0-9a-f-]{36}$/) });

export const publicSettingSchemas = {
  portrait: portraitSchema,
  assistant: assistantSchema,
  identity: identitySchema,
  availability: availabilitySchema,
  currently: currentlySchema,
  contact: contactSchema,
  social: socialSchema,
  footer: footerSchema,
  navigation: navigationSchema,
  home_sections: homeSectionsSchema,
  system_messages: systemMessagesSchema,
  privacy: privacySchema,
  terms: termsSchema,
  hero_labels: heroLabelsSchema,
  colophon: colophonSchema,
} as const;

export type PublicSettings = {
  [K in keyof typeof publicSettingSchemas]?: z.infer<(typeof publicSettingSchemas)[K]>;
};

/** The groups the admin can edit. The contact group also holds the private notification address (FR-036). */
export const adminSettingSchemas = {
  identity: identitySchema,
  availability: availabilitySchema,
  currently: currentlySchema,
  contact: contactSchema.extend({ notificationEmail: z.email().max(254).optional() }),
  social: socialSchema,
  footer: footerSchema,
  privacy: privacySchema,
  terms: termsSchema,
  hero_labels: heroLabelsSchema,
  colophon: colophonSchema,
  system_messages: systemMessagesSchema,
  assistant: assistantAdminSchema,
} as const;

export type AdminSettingKey = keyof typeof adminSettingSchemas;
export const adminSettingKeys = Object.keys(adminSettingSchemas) as AdminSettingKey[];
