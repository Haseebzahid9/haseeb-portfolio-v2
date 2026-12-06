import type { FieldSpec } from "@/lib/admin-settings-spec";
import type { ContentResource } from "@/lib/schemas/content";

/** How each content list looks in the admin. Validation lives in src/lib/schemas/content.ts. */
export type ResourceSpec = {
  title: string;
  intro: string;
  itemLabel: string;
  /** Fields joined to name a row in the list. */
  titleKeys: string[];
  blank: Record<string, unknown>;
  fields: FieldSpec[];
};

const visible: FieldSpec = { name: "isVisible", label: "Show on the site", kind: "checkbox" };

export const contentSpec: Record<ContentResource, ResourceSpec> = {
  experience: {
    title: "Experience",
    intro: "Jobs and internships, shown on the home page and on About.",
    itemLabel: "entry",
    titleKeys: ["role", "organisation"],
    blank: { employmentType: "internship", isCurrent: false, isVisible: true, skillIds: [], descriptionMd: "" },
    fields: [
      { name: "role", label: "Role", kind: "text" },
      { name: "organisation", label: "Organisation", kind: "text" },
      { name: "organisationUrl", label: "Organisation website", kind: "url", hint: "Optional, https://" },
      {
        name: "employmentType",
        label: "Type",
        kind: "select",
        options: [
          { value: "internship", label: "Internship" },
          { value: "part_time", label: "Part-time" },
          { value: "full_time", label: "Full-time" },
          { value: "freelance", label: "Freelance" },
          { value: "volunteer", label: "Volunteer" },
        ],
      },
      { name: "location", label: "Location", kind: "text" },
      {
        name: "locationType",
        label: "Work setting",
        kind: "select",
        blank: "Not stated",
        options: [
          { value: "on_site", label: "On-site" },
          { value: "remote", label: "Remote" },
          { value: "hybrid", label: "Hybrid" },
        ],
      },
      { name: "startMonth", label: "Start month", kind: "month", hint: "YYYY-MM, for example 2026-06" },
      { name: "isCurrent", label: "I work here now", kind: "checkbox" },
      { name: "endMonth", label: "End month", kind: "month", hint: "YYYY-MM", hideIf: "isCurrent" },
      { name: "descriptionMd", label: "What you did", kind: "textarea", hint: "One point per line, each starting with a hyphen. Up to 1,500 characters." },
      { name: "skillIds", label: "Technologies", kind: "skills" },
      visible,
    ],
  },
  education: {
    title: "Education",
    intro: "Degrees and schools.",
    itemLabel: "entry",
    titleKeys: ["degree", "institution"],
    blank: { isExpected: false, isVisible: true, coursework: [], descriptionMd: "" },
    fields: [
      { name: "degree", label: "Degree", kind: "text" },
      { name: "field", label: "Field", kind: "text", hint: "Optional" },
      { name: "institution", label: "Institution", kind: "text" },
      { name: "institutionUrl", label: "Institution website", kind: "url", hint: "Optional, https://" },
      { name: "startYear", label: "Start year", kind: "number" },
      { name: "endYear", label: "End year", kind: "number", hint: "Leave blank if not known" },
      { name: "isExpected", label: "The end year is expected", kind: "checkbox" },
      { name: "coursework", label: "Coursework", kind: "lines", hint: "One course per line, up to 15." },
      { name: "descriptionMd", label: "Description", kind: "textarea", hint: "Optional. Up to 1,000 characters." },
      visible,
    ],
  },
  certifications: {
    title: "Certificates",
    intro: "Courses and certificates, shown on the home page and on About.",
    itemLabel: "certificate",
    titleKeys: ["name", "issuer"],
    blank: { isVisible: true },
    fields: [
      { name: "name", label: "Name", kind: "text" },
      { name: "issuer", label: "Issuer", kind: "text" },
      { name: "issueMonth", label: "Issued", kind: "month", hint: "Optional, YYYY-MM" },
      { name: "credentialId", label: "Credential ID", kind: "text", hint: "Optional" },
      { name: "credentialUrl", label: "Credential link", kind: "url", hint: "Optional, https://" },
      { name: "description", label: "Description", kind: "textarea", hint: "Optional. Up to 300 characters." },
      visible,
    ],
  },
  "skill-categories": {
    title: "Skill groups",
    intro: "The headings skills are grouped under.",
    itemLabel: "group",
    titleKeys: ["name"],
    blank: { isVisible: true },
    fields: [
      { name: "name", label: "Name", kind: "text" },
      { name: "slug", label: "Slug", kind: "text", hint: "Optional. Made from the name when blank." },
      visible,
    ],
  },
  skills: {
    title: "Skills",
    intro: "Technologies, used by projects, experience and the Technologies section.",
    itemLabel: "skill",
    titleKeys: ["name", "group"],
    blank: { isVisible: true },
    fields: [
      { name: "name", label: "Name", kind: "text" },
      { name: "categoryId", label: "Group", kind: "select", options: [] },
      { name: "slug", label: "Slug", kind: "text", hint: "Optional. Made from the name when blank." },
      { name: "url", label: "Link", kind: "url", hint: "Optional, https://" },
      visible,
    ],
  },
};
