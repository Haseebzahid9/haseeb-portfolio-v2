// @vitest-environment node
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { describeActivity, isRecorded } from "@/lib/activity";
import type { Database } from "@/server/db/client";
import { InvalidCredentialsError } from "@/server/errors";
import { listActivity, purgeOldActivity, recordActivity } from "@/server/services/activity";
import { createTestDb } from "../helpers/db";

const state = vi.hoisted(() => ({ db: undefined as unknown, tasks: [] as (() => Promise<void>)[] }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
  after: (task: () => Promise<void>) => state.tasks.push(task),
}));
vi.mock("@/server/db/client", () => ({ getDb: () => state.db }));

const { ok, withRoute } = await import("@/server/http/envelope");

let db: Database;
let close: () => Promise<void>;
beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  state.db = test.db;
  close = () => test.pg.close();
});
afterAll(async () => {
  await close();
});

async function call(route: string, method: string, path: string, fail = false) {
  const handler = withRoute(route, async () => {
    if (fail) throw new InvalidCredentialsError();
    return ok({});
  });
  await handler(new NextRequest(`https://haseeb.example/api/v1/admin/${path}`, { method }));
  for (const task of state.tasks.splice(0)) await task();
}

describe("admin activity record", () => {
  it("records successful changes and failed sign-ins, not reads or other failures", async () => {
    await call("admin.projects.publish", "POST", "projects/abc/publish");
    await call("admin.projects.get", "GET", "projects/abc");
    await call("admin.projects.patch", "PATCH", "projects/abc", true);
    await call("contact.create", "POST", "contact");
    await call("admin.auth.login", "POST", "auth/login", true);
    const rows = await listActivity(db);
    expect(rows.map((r) => r.action).sort()).toEqual(["admin.auth.login_failed", "admin.projects.publish"]);
    expect(rows.find((r) => r.action === "admin.projects.publish")?.target).toBe("projects/abc/publish");
  });

  it("describes entries in plain words", () => {
    expect(describeActivity("admin.settings.put", "settings/identity")).toBe("Saved settings: identity");
    expect(describeActivity("admin.content.create", "certificates")).toBe("Added an item: certificates");
    expect(describeActivity("admin.projects.publish", "projects/abc/publish")).toBe("Published a project");
    expect(isRecorded("admin.uploads.request")).toBe(false);
  });

  it("deletes entries after 13 months", async () => {
    await recordActivity(db, "admin.auth.login", "auth/login");
    expect(await purgeOldActivity(db)).toBe(0);
    const later = new Date();
    later.setUTCFullYear(later.getUTCFullYear() + 2);
    expect(await purgeOldActivity(db, later)).toBeGreaterThan(0);
  });
});
