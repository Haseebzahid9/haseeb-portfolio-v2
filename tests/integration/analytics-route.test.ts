// @vitest-environment node
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/server/db/client";
import { analyticsSessions } from "@/server/db/schema";
import { createTestDb } from "../helpers/db";

const state = vi.hoisted(() => ({ db: undefined as unknown, tasks: [] as (() => Promise<void>)[], admin: false }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
  after: (task: () => Promise<void>) => state.tasks.push(task),
}));
vi.mock("@/server/env", () => ({
  getEnv: () => ({
    NEXT_PUBLIC_SITE_URL: "https://haseeb.example",
    IP_HASH_SALT: "salt-0123456789abcdef",
    CRON_SECRET: "cron-secret-0123456789",
  }),
}));
vi.mock("@/server/db/client", () => ({ getDb: () => state.db }));
vi.mock("@/server/auth/requireAdmin", () => ({
  requireAdmin: async () => {
    if (!state.admin) throw new Error("not admin");
    return { userId: "u", email: "owner@example.com" };
  },
}));

const { POST } = await import("@/app/api/v1/analytics/collect/route");
const cron = await import("@/app/api/v1/cron/analytics/route");

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
let session = 0;
function request(headers: Record<string, string> = {}, body?: unknown) {
  session += 1;
  return new NextRequest("https://haseeb.example/api/v1/analytics/collect", {
    method: "POST",
    headers: { origin: "https://haseeb.example", "user-agent": CHROME, "content-type": "application/json", ...headers },
    body: JSON.stringify(
      body ?? {
        visitorId: "8a4f2c1e-2b3d-4e5f-8a9b-0c1d2e3f4a5b",
        sessionId: `1b2c3d4e-5f60-4718-9a0b-${String(session).padStart(12, "0")}`,
        events: [{ name: "page_view", path: "/" }],
      },
    ),
  });
}
async function send(req: NextRequest) {
  const response = await POST(req);
  for (const task of state.tasks.splice(0)) await task();
  return response;
}
const stored = async () => (await (state.db as Database).select().from(analyticsSessions)).length;

let close: () => Promise<void>;
beforeAll(async () => {
  const test = await createTestDb();
  state.db = test.db;
  close = () => test.pg.close();
});
afterAll(async () => {
  await close();
});
beforeEach(async () => {
  state.admin = false;
  await (state.db as Database).delete(analyticsSessions);
});

describe("POST /api/v1/analytics/collect", () => {
  it("stores a visit and answers 202 with no body", async () => {
    const response = await send(request());
    expect(response.status).toBe(202);
    expect(await response.text()).toBe("");
    expect(await stored()).toBe(1);
  });

  it("rejects another origin and invalid bodies", async () => {
    expect((await send(request({ origin: "https://evil.example" }))).status).toBe(403);
    expect((await send(request({}, { visitorId: "x", events: [] }))).status).toBe(422);
    expect(await stored()).toBe(0);
  });

  it("drops bots, Do Not Track and Global Privacy Control without telling the sender", async () => {
    const drops: Record<string, string>[] = [{ "user-agent": "Googlebot/2.1" }, { dnt: "1" }, { "sec-gpc": "1" }];
    for (const headers of drops) {
      expect((await send(request(headers))).status).toBe(202);
    }
    expect(await stored()).toBe(0);
  });

  it("does not count the signed-in owner", async () => {
    state.admin = true;
    expect((await send(request({ cookie: "sb-project-auth-token=abc" }))).status).toBe(202);
    expect(await stored()).toBe(0);
    state.admin = false;
    await send(request({ cookie: "sb-project-auth-token=abc" }));
    expect(await stored()).toBe(1);
  });
});

describe("GET /api/v1/cron/analytics", () => {
  const call = (authorization?: string) =>
    cron.GET(
      new NextRequest("https://haseeb.example/api/v1/cron/analytics", {
        headers: authorization ? { authorization } : {},
      }),
    );

  it("needs the cron secret", async () => {
    expect((await call()).status).toBe(401);
    expect((await call("Bearer wrong-secret-0123456")).status).toBe(401);
  });

  it("totals yesterday and purges old rows", async () => {
    const response = await call("Bearer cron-secret-0123456789");
    expect(response.status).toBe(200);
    const { data } = await response.json();
    expect(data).toMatchObject({ purgedSessions: 0 });
    expect(data.day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
