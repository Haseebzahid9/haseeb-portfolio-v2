// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { breadcrumbs } from "@/components/admin/Breadcrumbs";
import { reviewSchema } from "@/lib/schemas/admin-tools";
import type { Database } from "@/server/db/client";
import { runSeed } from "@/server/db/seed";
import { needsReview, reviewList, setReview } from "@/server/services/admin-review";
import { adminSearch } from "@/server/services/admin-search";
import { createTestDb } from "../helpers/db";

let db: Database;
let close: () => Promise<void>;

beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  close = () => test.pg.close();
  await runSeed(db);
});
afterAll(async () => close());

describe("review marks", () => {
  it("lists every area and clears or sets one mark at a time", async () => {
    const skills = (await reviewList(db)).find((group) => group.area === "skills")!;
    const before = (await needsReview(db)).find((row) => row.label === "Skills")!.count;
    await setReview(db, "skills", skills.items[0].id, false);
    expect((await needsReview(db)).find((row) => row.label === "Skills")!.count).toBe(before - 1);
    await setReview(db, "skills", skills.items[0].id, true);
    expect((await needsReview(db)).find((row) => row.label === "Skills")!.count).toBe(before);
  });

  it("handles a settings group by its key", async () => {
    const settings = (await reviewList(db)).find((group) => group.area === "settings")!;
    await setReview(db, "settings", settings.items[0].id, false);
    const after = (await reviewList(db)).find((group) => group.area === "settings")!;
    expect(after.items.find((item) => item.id === settings.items[0].id)?.needsReview).toBe(false);
  });

  it("refuses unknown areas and items", async () => {
    expect(reviewSchema.safeParse({ area: "messages", id: "x", needsReview: false }).success).toBe(false);
    await expect(setReview(db, "projects", "not-a-uuid", false)).rejects.toThrow("Item not found.");
    await expect(setReview(db, "settings", "nothing", false)).rejects.toThrow();
  });
});

describe("admin search", () => {
  it("finds items by name and treats wildcards as text", async () => {
    const hits = await adminSearch(db, "nexappra");
    expect(hits.map((hit) => hit.kind)).toContain("Experience");
    expect(await adminSearch(db, "%%")).toEqual([]);
    expect(await adminSearch(db, "__")).toEqual([]);
  });
});

describe("breadcrumbs", () => {
  it("names each level and skips the dashboard", () => {
    expect(breadcrumbs("/haseebali1977")).toEqual([]);
    expect(breadcrumbs("/haseebali1977/projects/abc").map((c) => c.label)).toEqual(["Dashboard", "Projects", "Edit project"]);
    expect(breadcrumbs("/haseebali1977/visitors/sessions/abc").map((c) => c.label)).toEqual(["Dashboard", "Visitors", "Session"]);
    expect(breadcrumbs("/haseebali1977/settings/identity").map((c) => c.label)).toEqual(["Dashboard", "Settings", "Identity"]);
  });
});
