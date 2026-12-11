import type { AdminSettingKey } from "@/lib/schemas/settings";

/** What each settings group looks like in the form. Validation lives in the Zod schemas, not here. */
type Common = { name: string; label: string; hint?: string; /** Hidden while this boolean field is true (FR-074). */ hideIf?: string };

export type FieldSpec =
  | (Common & { kind: "text" | "textarea" | "email" | "url" | "month" | "number" })
  | (Common & { kind: "select"; options: { value: string; label: string }[]; blank?: string })
  | (Common & { kind: "checkbox" })
  /** A list of short strings, one per line, such as coursework. */
  | (Common & { kind: "lines" })
  /** Technologies picked from the skills list. */
  | (Common & { kind: "skills" })
  | (Common & { kind: "list"; max: number; itemLabel: string; fields: FieldSpec[] });

export type GroupSpec = { title: string; intro: string; fields: FieldSpec[]; stampToday?: string };

export const settingsSpec: Record<AdminSettingKey, GroupSpec> = {
  identity: {
    title: "Identity",
    intro: "Your name, the hero statement and the About text.",
    fields: [
      { name: "displayName", label: "Display name", kind: "text" },
      { name: "roleStatement", label: "Hero statement", kind: "text", hint: "Up to 160 characters." },
      { name: "heroIntro", label: "Hero paragraph", kind: "textarea", hint: "Up to 400 characters." },
      { name: "intro", label: "Home page About text", kind: "textarea", hint: "Up to 600 characters." },
      { name: "bioMd", label: "Bio (About page)", kind: "textarea", hint: "Paragraphs separated by a blank line. Up to 4,000 characters." },
      { name: "programme", label: "Programme", kind: "text" },
      { name: "institution", label: "Institution", kind: "text" },
      { name: "graduationYear", label: "Graduation year", kind: "number" },
      { name: "location", label: "Location", kind: "text" },
      { name: "languages", label: "Languages", kind: "lines", hint: "One per line, for example Urdu (native)." },
      { name: "softSkills", label: "Soft skills", kind: "lines", hint: "One per line." },
      {
        name: "expertise",
        label: "Areas of expertise (About page)",
        kind: "list",
        max: 4,
        itemLabel: "Area",
        fields: [
          { name: "title", label: "Title", kind: "text" },
          { name: "text", label: "Description", kind: "textarea", hint: "One or two sentences, up to 240 characters. Only things that are true." },
        ],
      },
      { name: "toolkit", label: "Technical toolkit (About page)", kind: "lines", hint: "One technology per line, up to 16." },
      {
        name: "focus",
        label: "Currently working on (About page)",
        kind: "list",
        max: 3,
        itemLabel: "Block",
        fields: [
          { name: "label", label: "Short label", kind: "text", hint: "For example Building or Exploring." },
          { name: "text", label: "Text", kind: "text", hint: "Up to 160 characters." },
        ],
      },
      {
        name: "activities",
        label: "Leadership and activities",
        kind: "list",
        max: 8,
        itemLabel: "Activity",
        fields: [
          { name: "role", label: "Role", kind: "text" },
          { name: "organisation", label: "Society or group", kind: "text" },
        ],
      },
    ],
  },
  availability: {
    title: "Availability",
    intro: "What you are open to right now.",
    fields: [
      {
        name: "state",
        label: "Open to",
        kind: "select",
        options: [
          { value: "internships", label: "Internships" },
          { value: "junior", label: "Junior roles" },
          { value: "freelance", label: "Freelance work" },
          { value: "not_looking", label: "Not looking" },
        ],
      },
      { name: "detail", label: "Detail", kind: "text", hint: "Up to 80 characters." },
      { name: "availableFrom", label: "Available from", kind: "month", hint: "Format YYYY-MM, for example 2027-07." },
    ],
  },
  currently: {
    title: "Currently building",
    intro: "Up to five things you are working on or learning now.",
    stampToday: "updatedAt",
    fields: [
      {
        name: "items",
        label: "Items",
        kind: "list",
        max: 5,
        itemLabel: "Item",
        fields: [
          { name: "text", label: "Text", kind: "text" },
          { name: "url", label: "Link (optional)", kind: "url" },
        ],
      },
    ],
  },
  contact: {
    title: "Contact",
    intro: "The public email, the private address that receives notifications, and the contact sentence.",
    fields: [
      { name: "publicEmail", label: "Public email", kind: "email" },
      { name: "notificationEmail", label: "Notification email (private)", kind: "email", hint: "Never shown on the site." },
      { name: "sentence", label: "Contact sentence", kind: "textarea", hint: "Up to 300 characters." },
      { name: "replyTimeText", label: "Reply time", kind: "text", hint: "Shown after a message is sent." },
    ],
  },
  social: {
    title: "Social links",
    intro: "Links shown in the hero, contact section and footer.",
    fields: [
      {
        name: "items",
        label: "Links",
        kind: "list",
        max: 10,
        itemLabel: "Link",
        fields: [
          {
            name: "platform",
            label: "Platform",
            kind: "select",
            options: ["github", "linkedin", "email", "website", "x", "other"].map((v) => ({ value: v, label: v })),
          },
          { name: "label", label: "Label", kind: "text" },
          { name: "url", label: "Address", kind: "text", hint: "https://… or mailto:…" },
          { name: "visible", label: "Show on the site", kind: "checkbox" },
        ],
      },
    ],
  },
  footer: {
    title: "Footer",
    intro: "The lines in the site footer.",
    fields: [
      { name: "heading", label: "Heading", kind: "text", hint: "Shown above the email in the footer." },
      { name: "roleLine", label: "Role line", kind: "text" },
      { name: "locationLine", label: "Location line", kind: "text" },
      { name: "showNav", label: "Show navigation links", kind: "checkbox" },
      { name: "showCvLink", label: "Show the resume link", kind: "checkbox" },
    ],
  },
  privacy: {
    title: "Privacy",
    intro: "The privacy page and the short note beside the contact form.",
    stampToday: "updatedAt",
    fields: [
      { name: "contactNote", label: "Contact form note", kind: "textarea", hint: "Up to 600 characters." },
      { name: "bodyMd", label: "Privacy page (Markdown)", kind: "textarea", hint: "Up to 12,000 characters." },
    ],
  },
  terms: {
    title: "Terms",
    intro: "The terms page.",
    stampToday: "updatedAt",
    fields: [{ name: "bodyMd", label: "Terms page (Markdown)", kind: "textarea", hint: "Up to 12,000 characters." }],
  },
  hero_labels: {
    title: "Hero labels",
    intro: "The short labels that point to the portrait.",
    fields: [
      {
        name: "items",
        label: "Labels",
        kind: "list",
        max: 4,
        itemLabel: "Label",
        fields: [{ name: "text", label: "Text", kind: "text" }],
      },
    ],
  },
  assistant: {
    title: "Portfolio guide",
    intro: "The guide answers visitors from your published content. Switching it off stops it at once.",
    fields: [
      { name: "enabled", label: "Guide is on", kind: "checkbox" },
      { name: "dailyCap", label: "Questions per day, all visitors", kind: "number", hint: "1 to 5000. Left empty: 200." },
      {
        name: "suggestedQuestions",
        label: "Suggested questions",
        kind: "list",
        max: 4,
        itemLabel: "Question",
        fields: [{ name: "text", label: "Question", kind: "text" }],
      },
    ],
  },
  colophon: {
    title: "Colophon",
    intro: "How this site is built.",
    fields: [{ name: "bodyMd", label: "Text", kind: "textarea", hint: "Up to 2,000 characters." }],
  },
  system_messages: {
    title: "System messages",
    intro: "The short lines on the 404 and error pages.",
    fields: [
      { name: "notFound", label: "Page not found", kind: "text" },
      { name: "error", label: "Something went wrong", kind: "text" },
    ],
  },
};
