// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/server/db/client";
import { messages } from "@/server/db/schema";
import { purgeOldMessages } from "@/server/services/messages";
import { createTestDb } from "../helpers/db";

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

describe("message retention (FR-085)", () => {
  it("deletes messages older than 18 months unless archived or kept", async () => {
    const old = new Date("2025-01-01T00:00:00.000Z");
    const recent = new Date("2026-06-01T00:00:00.000Z");
    const row = (name: string, extra: Partial<typeof messages.$inferInsert>) => ({ name, email: "a@example.com", body: "A message long enough.", ...extra });
    await db.insert(messages).values([
      row("Old unread", { createdAt: old }),
      row("Old archived", { createdAt: old, status: "archived" }),
      row("Old kept", { createdAt: old, keep: true }),
      row("Recent one", { createdAt: recent }),
    ]);
    expect(await purgeOldMessages(db, new Date("2026-12-08T00:00:00.000Z"))).toBe(1);
    const left = await db.select({ name: messages.name }).from(messages);
    expect(left.map((m) => m.name).sort()).toEqual(["Old archived", "Old kept", "Recent one"]);
  });
});
