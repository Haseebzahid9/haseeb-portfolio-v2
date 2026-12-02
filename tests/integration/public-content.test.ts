// @vitest-environment node
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/server/db/client";
import { projects, projectSkills, siteSettings, skills } from "@/server/db/schema";
import { runSeed } from "@/server/db/seed";
import {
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
  it("never returns draft projects (FR-013)", async () => {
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
  });

  it("reads seeded experience and education (FR-026, FR-027)", async () => {
    expect((await listExperience(db)).map((e) => e.organisation)).toEqual([
      "NexAppra Software House",
      "Amrood Labs (Pvt) Ltd",
    ]);
    expect((await listEducation(db))[0]).toMatchObject({ institution: "FAST-NUCES", isExpected: false });
  });

  it("seeds only verified identity facts", async () => {
    const settings = await readSettings(db);
    expect(settings.identity?.location).toBe("Lahore, Pakistan");
    expect(settings.identity?.roleStatement).toBeUndefined();
    expect(settings.availability).toBeUndefined();
    expect(settings.contact).toBeUndefined();
  });

  it("strips private settings fields and drops invalid values", async () => {
    await db.insert(siteSettings).values([
      { key: "contact", value: { publicEmail: "public@example.com", notificationEmail: "private@example.com" } },
      { key: "availability", value: { state: "sometimes" } },
    ]);
    const settings = await readSettings(db);
    expect(settings.contact).toEqual({ publicEmail: "public@example.com" });
    expect(settings.availability).toBeUndefined();
  });
});
