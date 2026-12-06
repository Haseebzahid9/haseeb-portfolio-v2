import { describe, expect, it } from "vitest";
import { adminCsp, publicCsp, securityHeaders } from "@/lib/csp";
import { jsonLd } from "@/lib/seo";

describe("content security policy (NFR-034)", () => {
  const base = { supabaseUrl: "https://abc.supabase.co/some/path", dev: false, https: true };

  it("keeps the public policy strict apart from inline scripts", () => {
    const csp = publicCsp(base);
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("img-src 'self' data: blob: https://abc.supabase.co");
    expect(csp).toContain("upgrade-insecure-requests");
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it("gives the admin a nonce, strict-dynamic and the hero script hash, without unsafe-inline scripts", () => {
    const csp = adminCsp({ ...base, nonce: "abc123", hashes: ["xyz="] });
    const scripts = csp.split("; ").find((d) => d.startsWith("script-src"))!;
    expect(scripts).toContain("'nonce-abc123'");
    expect(scripts).toContain("'strict-dynamic'");
    expect(scripts).toContain("'sha256-xyz='");
    expect(scripts).not.toContain("'unsafe-inline'");
  });

  it("only allows eval in development and only upgrades on https", () => {
    expect(publicCsp({ ...base, dev: true })).toContain("'unsafe-eval'");
    expect(publicCsp({ ...base, https: false })).not.toContain("upgrade-insecure-requests");
  });

  it("sends HSTS in production only", () => {
    expect(securityHeaders(false).some((h) => h.key === "Strict-Transport-Security")).toBe(true);
    expect(securityHeaders(true).some((h) => h.key === "Strict-Transport-Security")).toBe(false);
  });
});

describe("JSON-LD (FR-095)", () => {
  it("cannot close its script element", () => {
    expect(jsonLd({ name: "</script><script>alert(1)</script>" })).not.toContain("</script>");
  });
});
