// @vitest-environment node
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { createAnswerFilter } from "@/lib/assistant/answer";
import type { Database } from "@/server/db/client";
import { assistantMessages, rateLimitBuckets, siteSettings } from "@/server/db/schema";
import { runSeed } from "@/server/db/seed";
import { listExchanges, purgeOldExchanges, setFeedback } from "@/server/services/assistant";
import { buildContext } from "@/server/services/assistant-context";
import { createTestDb } from "../helpers/db";

const state = vi.hoisted(() => ({ db: undefined as unknown, key: "test-key" as string | undefined }));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("@/server/env", () => ({
  getEnv: () => ({ NEXT_PUBLIC_SITE_URL: "https://haseeb.example", IP_HASH_SALT: "salt-0123456789abcdef", GEMINI_API_KEY: state.key }),
}));
vi.mock("@/server/db/client", () => ({ getDb: () => state.db }));

const { POST } = await import("@/app/api/v1/assistant/route");

const CONVERSATION = "8a4f2c1e-2b3d-4e5f-8a9b-0c1d2e3f4a5b";
let db: Database;
let close: () => Promise<void>;
let sent: { url: string; headers: Record<string, string>; body: string }[] = [];

/** A stand-in for Gemini's streaming response; no request leaves the machine. */
function provider(chunks: string[], status = 200) {
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    sent.push({ url, headers: init.headers as Record<string, string>, body: String(init.body) });
    const sse = chunks.map((text) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\n\n`).join("");
    return new Response(sse, { status });
  });
}
const ask = (headers: Record<string, string> = {}, question = "What has he built?") =>
  POST(
    new NextRequest("https://haseeb.example/api/v1/assistant", {
      method: "POST",
      headers: { origin: "https://haseeb.example", accept: "application/json", ...headers },
      body: JSON.stringify({ question, conversationId: CONVERSATION }),
    }),
  );
const setAssistant = async (value: Record<string, unknown>) => {
  await db.insert(siteSettings).values({ key: "assistant", value }).onConflictDoUpdate({ target: siteSettings.key, set: { value } });
};

beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  state.db = test.db;
  close = () => test.pg.close();
  await runSeed(db);
});
afterAll(async () => {
  vi.unstubAllGlobals();
  await close();
});
beforeEach(async () => {
  sent = [];
  state.key = "test-key";
  await db.delete(rateLimitBuckets);
  await db.delete(assistantMessages);
  await setAssistant({ enabled: true, dailyCap: 50 });
  provider(["He built a CCTV system [S", "1] \u2014 and more [S999]."]);
});

describe("answer filter", () => {
  it("removes split citation marks and long dashes, and keeps only known sources", () => {
    const filter = createAnswerFilter([{ id: "S1", title: "EyeOn", url: "/projects/eyeon" }]);
    const text = filter.push("A system [S") + filter.push("1] \u2014 live, 2025\u20132026.");
    const end = filter.finish();
    expect(text + end.text).toBe("A system, live, 2025 to 2026.");
    expect(end.sources).toEqual([{ title: "EyeOn", url: "/projects/eyeon" }]);
    expect(end.refused).toBe(false);
  });

  it("notes an answer the content could not give", () => {
    const filter = createAnswerFilter([]);
    const text = filter.push("[UNKNOWN] I do not know.");
    const end = filter.finish();
    expect(text + end.text).toBe("I do not know.");
    expect(end.refused).toBe(true);
  });
});

describe("context bundle (FR-103)", () => {
  it("holds published projects only, with no email or phone number", async () => {
    const { text, sources } = await buildContext(db);
    expect(sources.some((s) => s.url.startsWith("/projects/"))).toBe(true);
    expect(text).not.toMatch(/@[\w-]+\.\w+/);
    expect(text).not.toMatch(/\b03\d{9}\b/);
    expect(text).not.toContain("NexAppra Software House website");
  });
  it("includes spoken languages, soft skills and activities", async () => {
    const identity = { displayName: "Test Owner", languages: ["Urdu (native)"], softSkills: ["Teamwork"], activities: [{ role: "Lead", organisation: "Test Society" }] };
    await db.insert(siteSettings).values({ key: "identity", value: identity }).onConflictDoUpdate({ target: siteSettings.key, set: { value: identity } });
    const { text } = await buildContext(db);
    expect(text).toContain("Languages spoken: Urdu (native)");
    expect(text).toContain("Soft skills: Teamwork");
    expect(text).toContain("Activity: Lead, Test Society");
  });
});

describe("POST /api/v1/assistant", () => {
  it("answers with sources, sends the key in a header and logs the exchange", async () => {
    const response = await ask();
    expect(response.status).toBe(200);
    const { data } = await response.json();
    expect(data.answer).toBe("He built a CCTV system, and more.");
    expect(data.sources).toHaveLength(1);
    expect(sent[0].url).not.toContain("test-key");
    expect(sent[0].headers["x-goog-api-key"]).toBe("test-key");
    const [row] = await listExchanges(db);
    expect(row).toMatchObject({ id: data.messageId, question: "What has he built?", refused: false, errorCode: null });
  });

  it("streams token, sources and done events", async () => {
    const response = await ask({ accept: "text/event-stream" });
    const text = await response.text();
    expect(response.headers.get("content-type")).toContain("text/event-stream");
    expect(text).toContain("event: token");
    expect(text).toContain("event: sources");
    expect(text).toContain("event: done");
  });

  it("is unavailable when switched off or without a key", async () => {
    await setAssistant({ enabled: false });
    expect((await ask()).status).toBe(503);
    await setAssistant({ enabled: true });
    state.key = undefined;
    expect((await ask()).status).toBe(503);
    expect(sent).toHaveLength(0);
  });

  it("limits each visitor to 10 questions in 10 minutes", async () => {
    for (let i = 0; i < 10; i++) expect((await ask()).status).toBe(200);
    expect((await ask()).status).toBe(429);
    expect(sent).toHaveLength(10);
  });

  it("stops at the global daily cap", async () => {
    await setAssistant({ enabled: true, dailyCap: 1 });
    expect((await ask()).status).toBe(200);
    expect((await ask({ "x-forwarded-for": "198.51.100.9" })).status).toBe(503);
    expect(sent).toHaveLength(1);
  });

  it("rejects another origin and long questions", async () => {
    expect((await ask({ origin: "https://evil.example" })).status).toBe(403);
    expect((await ask({}, "x".repeat(501))).status).toBe(422);
  });

  it("reports a provider failure and logs it", async () => {
    provider([], 500);
    expect((await ask()).status).toBe(502);
    expect((await listExchanges(db))[0].errorCode).toBe("UPSTREAM_ERROR");
  });

  it("keeps feedback to the right conversation and purges after 90 days", async () => {
    const { data } = await (await ask()).json();
    await expect(setFeedback(db, data.messageId, "00000000-0000-4000-8000-000000000000", 1)).rejects.toThrow();
    await setFeedback(db, data.messageId, CONVERSATION, -1);
    expect((await listExchanges(db))[0].feedback).toBe(-1);
    expect(await purgeOldExchanges(db)).toBe(0);
    expect(await purgeOldExchanges(db, new Date(Date.now() + 91 * 86_400_000))).toBe(1);
  });
});
