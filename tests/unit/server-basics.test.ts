// @vitest-environment node
import { describe, expect, it } from "vitest";
import { loginSchema } from "@/lib/schemas/auth";
import { safeNext } from "@/lib/safe-next";
import { parseEnv } from "@/server/env-schema";
import { AppError, ForbiddenError, InvalidCredentialsError, RateLimitError, ValidationError } from "@/server/errors";
import { errorResponse } from "@/server/http/envelope";
import { clientIp, hashValue } from "@/server/http/ip";
import { isAllowedOrigin } from "@/server/http/origin";
import { windowStart } from "@/server/services/rate-limit";

const goodEnv = {
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
  SUPABASE_SERVICE_ROLE_KEY: "service",
  DATABASE_URL: "postgres://u:p@host:6543/db",
  IP_HASH_SALT: "0123456789abcdef",
  CRON_SECRET: "0123456789abcdef",
};

describe("env schema", () => {
  it("accepts a complete environment", () => {
    expect(parseEnv(goodEnv).ok).toBe(true);
  });

  it("names every missing variable without printing values", () => {
    const result = parseEnv({ ...goodEnv, DATABASE_URL: undefined, IP_HASH_SALT: "short" });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.problems.join(" ")).toMatch(/DATABASE_URL/);
      expect(result.problems.join(" ")).toMatch(/IP_HASH_SALT/);
      expect(result.problems.join(" ")).not.toMatch(/short/);
    }
  });

  it("rejects a non-postgres database url", () => {
    expect(parseEnv({ ...goodEnv, DATABASE_URL: "mysql://x" }).ok).toBe(false);
  });
});

describe("origin check (SEC-05)", () => {
  const site = "https://example.dev";
  it("lets safe methods through without an Origin", () => {
    expect(isAllowedOrigin("GET", null, site)).toBe(true);
  });
  it("accepts a mutation from the site origin", () => {
    expect(isAllowedOrigin("POST", "https://example.dev", site)).toBe(true);
  });
  it("rejects a mutation from another origin", () => {
    expect(isAllowedOrigin("POST", "https://evil.example", site)).toBe(false);
    expect(isAllowedOrigin("DELETE", "https://example.dev.evil.example", site)).toBe(false);
  });
  it("rejects a mutation with no Origin or a malformed one", () => {
    expect(isAllowedOrigin("PATCH", null, site)).toBe(false);
    expect(isAllowedOrigin("POST", "not a url", site)).toBe(false);
  });
});

describe("safeNext (FR-052)", () => {
  it("keeps paths inside /admin", () => {
    expect(safeNext("/haseebali1977/projects")).toBe("/haseebali1977/projects");
    expect(safeNext("/haseebali1977/messages?status=unread")).toBe("/haseebali1977/messages?status=unread");
  });
  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/adminx",
    "/haseebali1977/../etc",
    "/haseebali1977//evil.example",
    "javascript:alert(1)",
    "/haseebali1977/login",
    "/haseebali1977/forbidden",
    "",
    null,
    undefined,
  ])("falls back to /admin for %s", (value) => {
    expect(safeNext(value)).toBe("/haseebali1977");
  });
});

describe("login schema", () => {
  it("trims and lowercases the email", () => {
    const parsed = loginSchema.parse({ email: "  Haseeb@Example.COM ", password: "x" });
    expect(parsed.email).toBe("haseeb@example.com");
  });
  it("rejects bad email and empty password", () => {
    expect(loginSchema.safeParse({ email: "nope", password: "x" }).success).toBe(false);
    expect(loginSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });
});

describe("error envelope (API 3, NFR-036)", () => {
  it("maps typed errors to status, code, message and request id", async () => {
    const res = errorResponse(new ValidationError({ email: "Enter a valid email address." }), "req_1");
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({
      error: {
        code: "VALIDATION_FAILED",
        message: "Some fields need attention.",
        fields: { email: "Enter a valid email address." },
        requestId: "req_1",
      },
    });
  });

  it("sets Retry-After on rate limit errors", () => {
    const res = errorResponse(new RateLimitError(2710.2), "req_2");
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("2711");
  });

  it("uses one generic message for failed logins", () => {
    expect(new InvalidCredentialsError().message).toBe("Email or password is incorrect");
    expect(new ForbiddenError().status).toBe(403);
  });

  it("hides unexpected errors behind a generic 500", async () => {
    const res = errorResponse(new Error("SELECT * FROM secrets failed at pg:5432"), "req_3");
    expect(res.status).toBe(500);
    const text = JSON.stringify(await res.json());
    expect(text).not.toMatch(/SELECT|secrets|5432/);
    expect(text).toMatch(/req_3/);
  });

  it("all typed errors extend AppError", () => {
    expect(new RateLimitError(1)).toBeInstanceOf(AppError);
  });
});

describe("ip helpers (NFR-041)", () => {
  it("takes the first forwarded address", () => {
    const request = new Request("http://x", { headers: { "x-forwarded-for": "203.0.113.5, 10.0.0.1" } });
    expect(clientIp(request)).toBe("203.0.113.5");
  });
  it("hashes with a salt and never returns the raw address", () => {
    const a = hashValue("203.0.113.5", "salt-one-123456");
    expect(a).not.toContain("203.0.113.5");
    expect(a).toHaveLength(64);
    expect(hashValue("203.0.113.5", "salt-two-123456")).not.toBe(a);
  });
});

describe("rate limit windows", () => {
  it("aligns fixed windows to the clock", () => {
    const now = new Date("2026-11-30T10:07:31.000Z");
    expect(windowStart(now, 900).toISOString()).toBe("2026-11-30T10:00:00.000Z");
    expect(windowStart(now, 86400).toISOString()).toBe("2026-11-30T00:00:00.000Z");
  });
});
