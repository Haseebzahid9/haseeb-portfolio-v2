// @vitest-environment node
import { describe, expect, it } from "vitest";
import { hardenCookieOptions } from "@/lib/auth-cookies";

describe("hardenCookieOptions (SEC-04)", () => {
  it("forces HttpOnly and SameSite=Lax over the library defaults", () => {
    const out = hardenCookieOptions({ httpOnly: false, sameSite: "none", path: "/", maxAge: 100 }, true);
    expect(out).toMatchObject({ httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 100 });
  });
  it("is not Secure outside production", () => {
    expect(hardenCookieOptions(undefined, false)).toMatchObject({ httpOnly: true, secure: false });
  });
});
