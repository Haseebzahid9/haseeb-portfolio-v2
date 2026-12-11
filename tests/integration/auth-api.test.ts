// @vitest-environment node
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/server/db/client";
import { addAdmin } from "@/server/services/admin-users";
import { createTestDb } from "../helpers/db";

const ADMIN_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const STRANGER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";

// Mutable fakes the mocked modules read from.
const state = vi.hoisted(() => ({
  db: undefined as unknown,
  signInUser: null as { id: string } | null,
  currentUser: null as { id: string } | null,
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

// connection() only works inside a real Next.js request. Everything else in next/server stays real.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("@/server/env", () => ({
  getEnv: () => ({
    NEXT_PUBLIC_SITE_URL: "https://site.test",
    IP_HASH_SALT: "0123456789abcdef",
  }),
}));
vi.mock("@/server/db/client", () => ({ getDb: () => state.db }));
vi.mock("@/server/auth/supabase", () => ({
  createSupabaseServerClient: async () => ({
    auth: {
      signInWithPassword: state.signIn,
      signOut: state.signOut,
      getUser: async () => ({ data: { user: state.currentUser }, error: null }),
    },
  }),
}));

const { POST: login } = await import("@/app/api/v1/admin/auth/login/route");
const { POST: logout } = await import("@/app/api/v1/admin/auth/logout/route");
const { GET: session } = await import("@/app/api/v1/admin/auth/session/route");

let close: () => Promise<void>;
beforeAll(async () => {
  const test = await createTestDb();
  state.db = test.db as unknown as Database;
  close = () => test.pg.close();
  await addAdmin(test.db as unknown as Database, ADMIN_ID, "owner@example.com");
});
afterAll(async () => {
  await close();
});
beforeEach(() => {
  state.signInUser = null;
  state.currentUser = null;
  state.signIn.mockReset();
  state.signOut.mockReset();
  state.signOut.mockResolvedValue({ error: null });
  state.signIn.mockImplementation(async () =>
    state.signInUser
      ? { data: { user: state.signInUser }, error: null }
      : { data: { user: null }, error: { message: "Invalid login credentials" } },
  );
});

let ipCounter = 0;
const post = (url: string, body: unknown, headers: Record<string, string> = {}) =>
  new NextRequest(`https://site.test${url}`, {
    method: "POST",
    headers: {
      origin: "https://site.test",
      "content-type": "application/json",
      "x-forwarded-for": `198.51.100.${++ipCounter}`,
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
const creds = { email: "owner@example.com", password: "correct horse" };

describe("POST /admin/auth/login", () => {
  it("rejects a cross-origin request before touching Supabase (403 ORIGIN_MISMATCH)", async () => {
    const res = await login(post("/api/v1/admin/auth/login", creds, { origin: "https://evil.test" }));
    expect(res.status).toBe(403);
    expect((await res.json()).error.code).toBe("ORIGIN_MISMATCH");
    expect(state.signIn).not.toHaveBeenCalled();
  });

  it("rejects a request with no Origin header", async () => {
    const req = new NextRequest("https://site.test/api/v1/admin/auth/login", {
      method: "POST",
      body: JSON.stringify(creds),
    });
    expect((await login(req)).status).toBe(403);
  });

  it("returns 400 for malformed JSON and 422 with field errors for bad input", async () => {
    expect((await login(post("/api/v1/admin/auth/login", "{not json"))).status).toBe(400);
    const res = await login(post("/api/v1/admin/auth/login", { email: "nope", password: "" }));
    expect(res.status).toBe(422);
    const body = await res.json();
    expect(body.error.code).toBe("VALIDATION_FAILED");
    expect(body.error.fields).toMatchObject({ email: expect.any(String), password: expect.any(String) });
    expect(body.error.requestId).toMatch(/^req_/);
    expect(res.headers.get("x-request-id")).toBe(body.error.requestId);
  });

  it("returns one generic 401 for wrong credentials", async () => {
    const res = await login(post("/api/v1/admin/auth/login", creds));
    expect(res.status).toBe(401);
    expect((await res.json()).error).toMatchObject({
      code: "INVALID_CREDENTIALS",
      message: "Email or password is incorrect",
    });
  });

  it("returns 429 with Retry-After after 5 failures from one address, without calling Supabase again", async () => {
    const headers = { "x-forwarded-for": "203.0.113.77" };
    for (let i = 0; i < 5; i++) {
      expect(
        (await login(post("/api/v1/admin/auth/login", { ...creds, email: `u${i}@example.com` }, headers))).status,
      ).toBe(401);
    }
    state.signIn.mockClear();
    const res = await login(post("/api/v1/admin/auth/login", creds, headers));
    expect(res.status).toBe(429);
    expect(Number(res.headers.get("Retry-After"))).toBeGreaterThan(0);
    expect((await res.json()).error.code).toBe("RATE_LIMITED");
    expect(state.signIn).not.toHaveBeenCalled();
  });

  it("ends the session and returns 403 for a valid account that is not allow-listed", async () => {
    state.signInUser = { id: STRANGER_ID };
    const res = await login(post("/api/v1/admin/auth/login", creds));
    expect(res.status).toBe(403);
    expect((await res.json()).error.code).toBe("FORBIDDEN");
    expect(state.signOut).toHaveBeenCalledOnce();
  });

  it("signs in the allow-listed owner and returns /admin", async () => {
    state.signInUser = { id: ADMIN_ID };
    const res = await login(post("/api/v1/admin/auth/login", creds));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { next: "/haseebali1977" } });
    expect(state.signOut).not.toHaveBeenCalled();
  });

  it("only follows next paths inside /admin", async () => {
    state.signInUser = { id: ADMIN_ID };
    const ok = await login(post("/api/v1/admin/auth/login", { ...creds, next: "/haseebali1977/projects" }));
    expect((await ok.json()).data.next).toBe("/haseebali1977/projects");
    const bad = await login(post("/api/v1/admin/auth/login", { ...creds, next: "https://evil.test" }));
    expect((await bad.json()).data.next).toBe("/haseebali1977");
  });
});

describe("POST /admin/auth/logout", () => {
  it("returns 401 without a session", async () => {
    expect((await logout(post("/api/v1/admin/auth/logout", {}))).status).toBe(401);
  });

  it("rejects a cross-origin request", async () => {
    state.currentUser = { id: ADMIN_ID };
    const res = await logout(post("/api/v1/admin/auth/logout", {}, { origin: "https://evil.test" }));
    expect(res.status).toBe(403);
    expect(state.signOut).not.toHaveBeenCalled();
  });

  it("signs out and returns 204", async () => {
    state.currentUser = { id: ADMIN_ID };
    const res = await logout(post("/api/v1/admin/auth/logout", {}));
    expect(res.status).toBe(204);
    expect(state.signOut).toHaveBeenCalledOnce();
  });
});

describe("GET /admin/auth/session", () => {
  const get = () => new NextRequest("https://site.test/api/v1/admin/auth/session");

  it("returns 401 without a session", async () => {
    const res = await session(get());
    expect(res.status).toBe(401);
    expect((await res.json()).error.code).toBe("UNAUTHENTICATED");
  });

  it("returns 403 and ends the session for an account that is not allow-listed", async () => {
    state.currentUser = { id: STRANGER_ID };
    const res = await session(get());
    expect(res.status).toBe(403);
    expect(state.signOut).toHaveBeenCalledOnce();
  });

  it("returns the owner for an allow-listed session", async () => {
    state.currentUser = { id: ADMIN_ID };
    const res = await session(get());
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { email: "owner@example.com", mfaEnrolled: false } });
  });
});
