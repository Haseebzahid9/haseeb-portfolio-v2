// @vitest-environment node
import { NextRequest } from "next/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Database } from "@/server/db/client";
import { isCronAuthorized } from "@/server/http/cron";
import { beat } from "@/server/services/heartbeat";
import { createTestDb } from "../helpers/db";

const state = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("@/server/env", () => ({ getEnv: () => ({ CRON_SECRET: "cron-secret-0123456789" }) }));
vi.mock("@/server/db/client", () => ({ getDb: () => state.db }));

const { GET } = await import("@/app/api/v1/cron/keepalive/route");

let close: () => Promise<void>;
beforeAll(async () => {
  const test = await createTestDb();
  state.db = test.db;
  close = () => test.pg.close();
});
afterAll(async () => {
  await close();
});

describe("cron authorisation", () => {
  it("accepts only the exact bearer secret", () => {
    expect(isCronAuthorized("Bearer s3cret-value", "s3cret-value")).toBe(true);
    expect(isCronAuthorized("Bearer s3cret-valuX", "s3cret-value")).toBe(false);
    expect(isCronAuthorized("s3cret-value", "s3cret-value")).toBe(false);
    expect(isCronAuthorized(null, "s3cret-value")).toBe(false);
    expect(isCronAuthorized("Bearer ", "")).toBe(false);
  });
});

describe("heartbeat (RK-09, NFR-049)", () => {
  it("updates the single heartbeat row", async () => {
    const when = new Date("2026-12-01T03:00:00.000Z");
    expect((await beat(state.db as Database, when)).toISOString()).toBe(when.toISOString());
  });
});

describe("GET /api/v1/cron/keepalive", () => {
  const call = (auth?: string) =>
    GET(new NextRequest("https://site.test/api/v1/cron/keepalive", { headers: auth ? { authorization: auth } : {} }));

  it("returns 401 without the cron secret", async () => {
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong-secret-000000")).status).toBe(401);
  });

  it("touches the heartbeat with the cron secret", async () => {
    const res = await call("Bearer cron-secret-0123456789");
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.data.ok).toBe(true);
    // Written just now, not the fixed time from the previous test.
    expect(Math.abs(Date.now() - Date.parse(body.data.beatAt))).toBeLessThan(60_000);
  });
});
