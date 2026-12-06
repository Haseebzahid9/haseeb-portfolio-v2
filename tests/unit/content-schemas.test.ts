import { describe, expect, it } from "vitest";
import { certificationBody, educationBody, experienceBody, skillBody } from "@/lib/schemas/content";

const job = {
  role: "Backend Web Developer Intern",
  organisation: "NexAppra Software House",
  employmentType: "internship",
  startMonth: "2026-06",
  endMonth: "2026-08",
};

describe("content schemas (FR-073 to FR-077, FR-117)", () => {
  it("needs an end month unless the role is current (FR-074)", () => {
    expect(experienceBody.safeParse(job).success).toBe(true);
    expect(experienceBody.safeParse({ ...job, endMonth: "" }).success).toBe(false);
    expect(experienceBody.safeParse({ ...job, endMonth: "", isCurrent: true }).success).toBe(true);
    expect(experienceBody.safeParse({ ...job, endMonth: "2026-01" }).success).toBe(false);
  });

  it("turns blank optional fields into null and rejects non-https links", () => {
    const parsed = experienceBody.parse({ ...job, location: "  ", organisationUrl: "" });
    expect(parsed.location).toBeNull();
    expect(parsed.organisationUrl).toBeNull();
    expect(experienceBody.safeParse({ ...job, organisationUrl: "http://example.com" }).success).toBe(false);
    expect(certificationBody.safeParse({ name: "A", issuer: "B", credentialUrl: "javascript:alert(1)" }).success).toBe(false);
  });

  it("checks education years and coursework", () => {
    const edu = { degree: "BS", institution: "FAST NUCES", startYear: "2023", endYear: "2027" };
    expect(educationBody.parse(edu).startYear).toBe(2023);
    expect(educationBody.safeParse({ ...edu, endYear: "2020" }).success).toBe(false);
    expect(educationBody.safeParse({ ...edu, startYear: "" }).success).toBe(false);
    expect(educationBody.safeParse({ ...edu, coursework: Array(16).fill("Course") }).success).toBe(false);
  });

  it("validates certificate months and skill slugs", () => {
    expect(certificationBody.safeParse({ name: "A", issuer: "B", issueMonth: "2026-13" }).success).toBe(false);
    expect(certificationBody.parse({ name: "A", issuer: "B", issueMonth: "" }).issueMonth).toBeNull();
    const category = "123e4567-e89b-42d3-a456-426614174000";
    expect(skillBody.safeParse({ name: "Go", categoryId: category, slug: "Bad Slug" }).success).toBe(false);
    expect(skillBody.safeParse({ name: "Go", categoryId: category }).success).toBe(true);
  });
});
