// @vitest-environment node
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/server/db/client";
import { projects, projectSkills, siteSettings, skills } from "@/server/db/schema";
import { runSeed } from "@/server/db/seed";
import {
  listCertifications,
  listEducation,
  listExperience,
  listPublishedProjects,
  listSkillGroups,
  readSettings,
} from "@/server/services/public-content";
import { createTestDb } from "../helpers/db";

let db: Database;
let close: () => Promise<void>;
beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  close = () => test.pg.close();
  await runSeed(db);
});
afterAll(async () => {
  await close();
});

describe("public read models", () => {
  it("lists the seeded CV projects with no status claimed", async () => {
    const seeded = await listPublishedProjects(db);
    // Seven CV projects and eight small GitHub projects; the NexAppra website stays a draft.
    expect(seeded).toHaveLength(15);
    expect(seeded.filter((p) => p.showInOtherWork)).toHaveLength(8);
    expect(seeded.map((p) => p.slug)).not.toContain("nexappra-software-house-website");
    expect(seeded.every((p) => p.status === null && p.role === null)).toBe(true);
  });

  it("never returns draft projects (FR-013)", async () => {
    await db.update(projects).set({ publication: "draft" });
    await db.delete(projectSkills);
    expect(await listPublishedProjects(db)).toEqual([]);
    const groups = await listSkillGroups(db);
    expect(groups.flatMap((g) => g.skills).every((s) => s.projects.length === 0)).toBe(true);
  });

  it("returns published projects with their technologies, primary first", async () => {
    const [target] = await db
      .update(projects)
      .set({ publication: "published", publishedAt: new Date("2026-01-01T00:00:00Z") })
      .where(eq(projects.slug, "banking-management-system"))
      .returning();
    const all = await db.select().from(skills);
    const id = (slug: string) => all.find((s) => s.slug === slug)!.id;
    await db.insert(projectSkills).values([
      { projectId: target.id, skillId: id("git"), isPrimary: false, sortOrder: 0 },
      { projectId: target.id, skillId: id("sql"), isPrimary: true, sortOrder: 1 },
    ]);

    const [published, ...rest] = await listPublishedProjects(db);
    expect(rest).toEqual([]);
    expect(published.technologies.map((t) => t.slug)).toEqual(["sql", "git"]);

    const sql = (await listSkillGroups(db)).flatMap((g) => g.skills).find((s) => s.name === "SQL")!;
    expect(sql.projects).toEqual([{ slug: "banking-management-system", title: "Banking Management System" }]);
    expect(sql.internships).toEqual(["NexAppra Software House"]);
  });

  it("reads seeded experience and education (FR-026, FR-027)", async () => {
    expect((await listExperience(db)).map((e) => e.organisation)).toEqual([
      "NexAppra Software House",
      "Amrood Labs (Pvt) Ltd",
    ]);
    expect((await listEducation(db))[0]).toMatchObject({ institution: "FAST-NUCES", isExpected: true });
  });

  it("seeds only verified identity facts", async () => {
    const settings = await readSettings(db);
    expect(settings.identity?.location).toBe("Lahore, Pakistan");
    expect(settings.identity?.roleStatement).toBe("I build web applications from the database up.");
    expect(settings.hero_labels?.items.map((i) => i.text)).toEqual(["Haseeb Raza, software developer", "Lahore, Pakistan (PKT)"]);
    expect(settings.privacy?.bodyMd).toBeTruthy();
    expect(settings.terms?.bodyMd).toBeTruthy();
    expect(settings.contact?.publicEmail).toBe("haseebzahid4998@gmail.com");
    expect(settings.contact).not.toHaveProperty("notificationEmail");
    expect(settings.currently).toBeUndefined();
  });

  it("strips private settings fields and drops invalid values", async () => {
    await db
      .update(siteSettings)
      .set({ value: { publicEmail: "public@example.com", notificationEmail: "private@example.com" } })
      .where(eq(siteSettings.key, "contact"));
    await db
      .update(siteSettings)
      .set({ value: { state: "sometimes" } })
      .where(eq(siteSettings.key, "availability"));
    const settings = await readSettings(db);
    expect(settings.contact).toEqual({ publicEmail: "public@example.com" });
    expect(settings.availability).toBeUndefined();
  });

  it("lists visible certificates in order (FR-117)", async () => {
    expect((await listCertifications(db)).map((c) => c.issuer)).toEqual(["EDUCBA", "EDUCBA", "Semrush", "UWorx Group"]);
  });
});
