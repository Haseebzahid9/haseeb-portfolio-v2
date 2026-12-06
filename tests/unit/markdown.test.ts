// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/server/services/markdown";

const html = async (source: string) =>
  (await renderMarkdown(source))
    .map((b) => (b.type === "html" || b.type === "code" ? b.html : ""))
    .join("");

describe("renderMarkdown (FR-020, FR-022, SEC-09)", () => {
  it("drops raw HTML and script payloads", async () => {
    const out = await html('<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\nplain');
    expect(out).not.toMatch(/<script|onerror|<img/i);
    expect(out).toContain("plain");
  });

  it("blocks javascript: links", async () => {
    const out = await html("[x](javascript:alert(1))");
    expect(out).not.toContain("javascript:");
  });

  it("adds rel to external links", async () => {
    expect(await html("[x](https://example.com)")).toContain('rel="noopener noreferrer"');
  });

  it("keeps remote images out and returns media references as blocks", async () => {
    const blocks = await renderMarkdown("![alt](https://evil.test/a.png)\n\n![d](media:abc)");
    expect(JSON.stringify(blocks)).not.toContain("evil.test");
    expect(blocks.some((b) => b.type === "media" && b.id === "abc")).toBe(true);
  });

  it("highlights fenced code and turns footnotes into sidenotes", async () => {
    const blocks = await renderMarkdown("```ts\nconst a = 1;\n```\n\nText[^1]\n\n[^1]: A note.");
    expect(blocks.some((b) => b.type === "code")).toBe(true);
    expect(JSON.stringify(blocks)).toContain("sidenote");
  });
});
