// @vitest-environment node
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/server/db/client";
import { RateLimitError, ValidationError } from "@/server/errors";
import { changePassword, sendPasswordCode } from "@/server/services/account";
import { createTestDb } from "../helpers/db";

const owner = { userId: "11111111-1111-4111-8111-111111111111", email: "owner@example.com" };
const auth = {
  signInWithPassword: vi.fn(),
  signInWithOtp: vi.fn(),
  verifyOtp: vi.fn(),
  admin: { updateUserById: vi.fn() },
};

vi.mock("@supabase/supabase-js", () => ({ createClient: () => ({ auth }) }));
vi.mock("@/server/env", () => ({
  getEnv: () => ({ NEXT_PUBLIC_SUPABASE_URL: "http://supabase.test", NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon", SUPABASE_SERVICE_ROLE_KEY: "service" }),
}));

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
beforeEach(() => {
  vi.clearAllMocks();
  auth.signInWithPassword.mockImplementation(async ({ password }) =>
    password === "right-password" ? { data: { user: { id: owner.userId } }, error: null } : { data: { user: null }, error: new Error("no") },
  );
  auth.signInWithOtp.mockResolvedValue({ error: null });
  auth.verifyOtp.mockImplementation(async ({ token }) =>
    token === "123456" ? { data: { user: { id: owner.userId } }, error: null } : { data: { user: null }, error: new Error("no") },
  );
  auth.admin.updateUserById.mockResolvedValue({ error: null });
});

const change = (currentPassword: string, code: string) => changePassword(db, owner, { currentPassword, code, newPassword: "a-much-longer-new-one" });

describe("changing the admin password", () => {
  it("emails a code only after the right current password", async () => {
    await expect(sendPasswordCode(db, owner, "wrong")).rejects.toBeInstanceOf(ValidationError);
    expect(auth.signInWithOtp).not.toHaveBeenCalled();
    await sendPasswordCode(db, owner, "right-password");
    expect(auth.signInWithOtp).toHaveBeenCalledWith({ email: owner.email, options: { shouldCreateUser: false } });
  });

  it("changes nothing without both the password and the code", async () => {
    await expect(change("wrong", "123456")).rejects.toBeInstanceOf(ValidationError);
    await expect(change("right-password", "000000")).rejects.toBeInstanceOf(ValidationError);
    expect(auth.admin.updateUserById).not.toHaveBeenCalled();
    await change("right-password", "123456");
    expect(auth.admin.updateUserById).toHaveBeenCalledWith(owner.userId, { password: "a-much-longer-new-one" });
  });

  it("stops after repeated wrong passwords, even with the right one next", async () => {
    for (let i = 0; i < 6; i++) await change("wrong", "123456").catch(() => undefined);
    await expect(change("right-password", "123456")).rejects.toBeInstanceOf(RateLimitError);
  });
});
