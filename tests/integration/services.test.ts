// @vitest-environment node
import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/server/db/client";
import {
  certifications,
  education,
  experience,
  experienceSkills,
  projects,
  projectSections,
  siteSettings,
  skillCategories,
  skills,
} from "@/server/db/schema";
import { runSeed } from "@/server/db/seed";
import {
  educationSeed,
  experienceSeed,
  projectsSeed,
  settingsSeed,
  skillCategoriesSeed,
} from "@/server/db/seed-data";
import { RateLimitError, ValidationError } from "@/server/errors";
import { addAdmin, findAdminByUserId } from "@/server/services/admin-users";
import { setFeaturedProjects } from "@/server/services/projects";
import { assertWithinLimit, currentCount, purgeExpiredBuckets, recordHit } from "@/server/services/rate-limit";
import { createTestDb } from "../helpers/db";

let db: Database;
let close: () => Promise<void>;
beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  close = () => test.pg.close();
});
afterAll(async () => {
  await close();
});

describe("rate limit service (FR-038, FR-055)", () => {
  const rule = { limit: 3, windowSeconds: 900 };
  const t0 = new Date("2026-11-30T10:01:00.000Z");

  it("counts hits per key and window", async () => {
    expect(await currentCount(db, "k1", 900, t0)).toBe(0);
    expect(await recordHit(db, "k1", 900, t0)).toBe(1);
    expect(await recordHit(db, "k1", 900, t0)).toBe(2);
    expect(await currentCount(db, "k1", 900, t0)).toBe(2);
    expect(await currentCount(db, "other", 900, t0)).toBe(0);
  });

  it("allows up to the limit, then throws 429 with a retry time", async () => {
    await recordHit(db, "k2", 900, t0);
    await recordHit(db, "k2", 900, t0);
    await assertWithinLimit(db, "k2", rule, t0); // 2 of 3 used
    await recordHit(db, "k2", 900, t0);
    const blocked = assertWithinLimit(db, "k2", rule, new Date("2026-11-30T10:05:00.000Z"));
    await expect(blocked).rejects.toBeInstanceOf(RateLimitError);
    await expect(blocked).rejects.toMatchObject({ status: 429, retryAfterSeconds: 600 });
  });

  it("starts fresh in the next window", async () => {
    await assertWithinLimit(db, "k2", rule, new Date("2026-11-30T10:15:00.000Z"));
  });

  it("purges only expired buckets", async () => {
    const removed = await purgeExpiredBuckets(db, new Date("2026-11-30T10:20:00.000Z"));
    expect(removed).toBeGreaterThan(0);
    expect(await currentCount(db, "k1", 900, t0)).toBe(0);
  });
});

describe("admin allow-list (FR-053)", () => {
  it("finds only users that were added", async () => {
    const id = "11111111-1111-4111-8111-111111111111";
    expect(await findAdminByUserId(db, id)).toBeNull();
    await addAdmin(db, id, "Owner@Example.com");
    await addAdmin(db, id, "owner@example.com"); // idempotent
    const admin = await findAdminByUserId(db, id);
    expect(admin?.email).toBe("Owner@Example.com");
    expect(await findAdminByUserId(db, "22222222-2222-4222-8222-222222222222")).toBeNull();
  });
});

describe("seed (verified facts only)", () => {
  it("loads the CV facts and is idempotent", async () => {
    await runSeed(db);
    await runSeed(db);
    const expectedSkills = skillCategoriesSeed.reduce((n, c) => n + c.skills.length, 0);
    expect(await db.select().from(skillCategories)).toHaveLength(skillCategoriesSeed.length);
    expect(await db.select().from(skills)).toHaveLength(expectedSkills);
    expect(await db.select().from(education)).toHaveLength(1);
    expect(await db.select().from(experience)).toHaveLength(experienceSeed.length);
    expect(await db.select().from(experienceSkills)).toHaveLength(experienceSeed.flatMap((e) => e.skills).length);
    const certs = await db.select().from(certifications);
    expect(certs).toHaveLength(4);
    expect(certs.every((c) => c.issueMonth === null && c.credentialUrl === null)).toBe(true);
  });

  it("records education and the two internships as in the CV", async () => {
    const [edu] = await db.select().from(education);
    expect(edu).toMatchObject({
      degree: "Bachelor of Science in Computer Science",
      institution: "FAST-NUCES",
      startYear: 2023,
      endYear: 2027,
    });
    expect(edu.isExpected).toBe(true);
    expect(edu.coursework).toEqual(educationSeed.coursework);
    const roles = (await db.select().from(experience)).map((e) => `${e.role} at ${e.organisation}`).sort();
    expect(roles).toEqual([
      "Backend Web Developer Intern at NexAppra Software House",
      "React Developer Intern at Amrood Labs (Pvt) Ltd",
    ]);
  });

  it("publishes the CV projects and leaves unconfirmed facts empty", async () => {
    const rows = await db.select().from(projects).where(eq(projects.publication, "published"));
    expect(rows.map((p) => p.title).sort()).toEqual(projectsSeed.filter((p) => !p.draft).map((p) => p.title).sort());
    for (const p of rows) {
      expect(p.summary).not.toBeNull();
      expect(p.status).toBeNull();
      expect(p.role).toBeNull();
      expect(p.teamSize).toBeNull();
      expect(p.repoUrl).toBeNull();
      expect(p.demoUrl).toBeNull();
      expect(p.periodStart).toBeNull();
    }
    expect(await db.select().from(projectSections)).toHaveLength(projectsSeed.flatMap((p) => p.sections).length);
  });

  it("does not overwrite owner edits when run again", async () => {
    await db.update(projects).set({ title: "Edited by owner" }).where(eq(projects.slug, "banking-management-system"));
    await runSeed(db);
    const [row] = await db.select().from(projects).where(eq(projects.slug, "banking-management-system"));
    expect(row.title).toBe("Edited by owner");
  });
});

describe("seed drafts (Addendum 02 sections 5.4 and 9)", () => {
  it("flags every drafted row as needing review", async () => {
    for (const [name, table] of [
      ["skills", skills],
      ["education", education],
      ["experience", experience],
      ["certifications", certifications],
      ["projects", projects],
      ["site_settings", siteSettings],
    ] as const) {
      const rows = await db.select({ flag: table.needsReview }).from(table);
      expect(rows.length, name).toBeGreaterThan(0);
      expect(rows.every((r) => r.flag), name).toBe(true);
    }
  });

  it("seeds at most two featured plates, numbered 1 and 2", async () => {
    const featured = await db.select().from(projects).where(eq(projects.isFeatured, true));
    expect(featured.length).toBeLessThanOrEqual(2);
    expect(featured.map((p) => p.featuredOrder).sort()).toEqual([1, 2].slice(0, featured.length));
  });

  it("lists the small GitHub projects as other work, without links nobody confirmed", async () => {
    const rows = await db.select().from(projects).where(eq(projects.showInOtherWork, true));
    expect(rows).toHaveLength(8);
    for (const p of rows) {
      expect(p.otherWorkLine, p.slug).toBeTruthy();
      expect(p.otherWorkLine!.length).toBeLessThanOrEqual(140);
      expect(p.repoUrl).toBeNull();
      expect(p.isFeatured).toBe(false);
    }
  });

  it("keeps the NexAppra website out of the public list until permission is confirmed", async () => {
    const [row] = await db.select().from(projects).where(eq(projects.slug, "nexappra-software-house-website"));
    expect(row.publication).toBe("draft");
    expect(row.publishedAt).toBeNull();
  });

  it("stores the confirmed hero statement, hero labels, privacy and terms", async () => {
    const value = async (key: string) =>
      (await db.select().from(siteSettings).where(eq(siteSettings.key, key)))[0]?.value as Record<string, unknown>;
    expect((await value("identity")).roleStatement).toBe("I build web applications from the database up.");
    expect(((await value("hero_labels")).items as unknown[]).length).toBe(2);
    expect(String((await value("privacy")).bodyMd)).toContain("Cloudflare Turnstile");
    expect(String((await value("terms")).bodyMd)).toContain("No warranty");
  });

  it("writes drafts in the house voice: no em dashes, emojis, exclamation marks or banned words", () => {
    const banned =
      /(passionate|innovative|cutting-edge|seamless|leverage|robust|crafting|journey|unlock|elevate|delve|empower|world-class)/i;
    const texts = JSON.stringify([settingsSeed, projectsSeed]);
    // Written with code points so this file itself holds no dash or emoji character.
    const dashes = new RegExp(`[${String.fromCharCode(0x2014, 0x2013)}]`);
    const emoji = new RegExp(`${String.fromCharCode(0x5c)}p{Extended_Pictographic}`, "u");
    expect(texts).not.toMatch(dashes);
    expect(texts).not.toMatch(emoji);
    expect(texts).not.toContain("!");
    expect(texts).not.toMatch(banned);
    expect(texts).not.toContain("[TBD]");
    expect(texts).not.toContain("FAST NUCES");
  });

  it("refreshes a flagged settings group only when asked, and never a confirmed one", async () => {
    const identity = () => db.select().from(siteSettings).where(eq(siteSettings.key, "identity"));
    const stale = { displayName: "Haseeb Raza", roleStatement: "Old statement." };
    await db.update(siteSettings).set({ value: stale }).where(eq(siteSettings.key, "identity"));
    await runSeed(db);
    expect((await identity())[0].value).toEqual(stale);
    await db.update(siteSettings).set({ needsReview: false }).where(eq(siteSettings.key, "identity"));
    await runSeed(db, { refreshDrafts: true });
    expect((await identity())[0].value).toEqual(stale);
    await db.update(siteSettings).set({ needsReview: true }).where(eq(siteSettings.key, "identity"));
    await runSeed(db, { refreshDrafts: true });
    expect((await identity())[0].value).toMatchObject({ roleStatement: "I build web applications from the database up." });
  });
});

describe("featured projects (FR-070)", () => {
  let ids: string[] = [];
  beforeAll(async () => {
    await db.update(projects).set({ publication: "published" });
    ids = (await db.select({ id: projects.id }).from(projects).orderBy(projects.slug)).map((r) => r.id);
  });

  const order = async () =>
    (await db.select().from(projects).where(eq(projects.isFeatured, true)).orderBy(projects.featuredOrder)).map(
      (p) => p.id,
    );

  it("sets positions in the given order", async () => {
    await setFeaturedProjects(db, [ids[0], ids[1]]);
    expect(await order()).toEqual([ids[0], ids[1]]);
  });

  it("swaps and reorders without tripping the unique index", async () => {
    await setFeaturedProjects(db, [ids[1], ids[0]]);
    expect(await order()).toEqual([ids[1], ids[0]]);
    await setFeaturedProjects(db, [ids[1], ids[3]]);
    expect(await order()).toEqual([ids[1], ids[3]]);
  });

  it("rejects more than 4, duplicates and unpublished projects, leaving the list unchanged", async () => {
    await expect(setFeaturedProjects(db, [ids[0], ids[1], ids[2], ids[4], ids[5]])).rejects.toBeInstanceOf(ValidationError);
    await expect(setFeaturedProjects(db, [ids[0], ids[0]])).rejects.toBeInstanceOf(ValidationError);
    await db.update(projects).set({ publication: "draft" }).where(eq(projects.id, ids[2]));
    await expect(setFeaturedProjects(db, [ids[2]])).rejects.toMatchObject({ code: "VALIDATION_FAILED" });
    expect(await order()).toEqual([ids[1], ids[3]]);
  });

  it("clears everything with an empty list", async () => {
    await setFeaturedProjects(db, []);
    expect(await order()).toEqual([]);
  });
});
