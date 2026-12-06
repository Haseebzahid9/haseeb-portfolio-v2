import "server-only";
import {
  cvCertificates,
  cvEducation,
  cvExperience,
  cvSettings,
  cvSections,
  experienceCvSkills,
  projectsCv,
  skillGroupsCv,
  slugify,
} from "@/server/cv-content";

/**
 * Seed content. It is the same CV content the site shows without a database (src/server/cv-content.ts), so a
 * database run and a database-less run match. Only facts stated in the CV: no results, dates, statuses or images
 * are invented, and fields the owner has not confirmed stay empty (content/confirmation.md).
 */
export const skillCategoriesSeed = skillGroupsCv.map((group) => ({
  name: group.name,
  slug: slugify(group.name),
  skills: group.skills.map((name) => [name, slugify(name)] as const),
}));

const edu = cvEducation[0];
export const educationSeed = {
  degree: edu.degree,
  institution: edu.institution,
  startYear: edu.startYear,
  endYear: edu.endYear as number,
  isExpected: edu.isExpected,
  coursework: edu.coursework,
};

export const experienceSeed = cvExperience.map((entry) => ({
  role: entry.role,
  organisation: entry.organisation,
  location: entry.location,
  startMonth: entry.startMonth,
  endMonth: entry.endMonth as string,
  descriptionMd: entry.description,
  skills: experienceCvSkills[entry.id as keyof typeof experienceCvSkills].map(slugify),
}));

export const certificationsSeed = cvCertificates.map((c) => ({ name: c.name, issuer: c.issuer as string }));

export const settingsSeed = [
  ...Object.entries(cvSettings).map(([key, value]) => ({
    key,
    value: key === "contact" ? { ...value, notificationEmail: "haseebzahid4998@gmail.com", replyTimeText: undefined } : value,
  })),
];

/** The CV projects, published with wording from the CV only (owner decision, 2026-12-03). */
export const projectsSeed = projectsCv.map((project) => ({
  slug: project.slug,
  title: project.title,
  category: project.category,
  summary: project.summary,
  featured: project.featured,
  draft: project.draft ?? false,
  otherWorkLine: project.otherWorkLine ?? null,
  sections: cvSections(project),
  skills: project.tech.map(slugify),
}));
