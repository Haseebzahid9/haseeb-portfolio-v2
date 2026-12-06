import { describe, expect, it } from "vitest";
import { projectPatchSchema, sectionsPutSchema } from "@/lib/schemas/admin";
import { adminSettingSchemas, publicSettingSchemas } from "@/lib/schemas/settings";

describe("admin schemas (FR-061, FR-062, FR-086)", () => {
  it("keeps the notification email for the admin and strips it from the public read model", () => {
    const value = { publicEmail: "a@example.com", notificationEmail: "b@example.com" };
    expect(adminSettingSchemas.contact.parse(value).notificationEmail).toBe("b@example.com");
    expect(publicSettingSchemas.contact.parse(value)).not.toHaveProperty("notificationEmail");
  });

  it("treats blank project fields as not set and rejects non-https links", () => {
    const parsed = projectPatchSchema.parse({ expectedUpdatedAt: "t", role: "  ", teamSize: "", repoUrl: "" });
    expect(parsed).toMatchObject({ role: null, teamSize: null, repoUrl: null });
    expect(projectPatchSchema.safeParse({ expectedUpdatedAt: "t", repoUrl: "javascript:alert(1)" }).success).toBe(false);
    expect(projectPatchSchema.safeParse({ expectedUpdatedAt: "t", slug: "Bad Slug" }).success).toBe(false);
  });

  it("limits section count, type and length", () => {
    const item = { type: "overview", heading: "", bodyMd: "x", isVisible: true };
    expect(sectionsPutSchema.safeParse({ expectedUpdatedAt: "t", items: [item] }).success).toBe(true);
    expect(sectionsPutSchema.safeParse({ expectedUpdatedAt: "t", items: [{ ...item, type: "nope" }] }).success).toBe(false);
    expect(sectionsPutSchema.safeParse({ expectedUpdatedAt: "t", items: [{ ...item, bodyMd: "x".repeat(20001) }] }).success).toBe(false);
  });
});
