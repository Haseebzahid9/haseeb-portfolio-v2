import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { afterAll, describe, expect, it } from "vitest";
import type { Database } from "@/server/db/client";
import * as schema from "@/server/db/schema";
import { runSeed } from "@/server/db/seed";
import { RateLimitError } from "@/server/errors";
import { findAdminByUserId } from "@/server/services/admin-users";
import { beat } from "@/server/services/heartbeat";
import { setFeaturedProjects } from "@/server/services/projects";
import { assertWithinLimit, recordHit } from "@/server/services/rate-limit";
import { localSupabase } from "./local";

/**
 * Roadmap Phase 2 testing checkpoint: service integration tests against local Supabase.
 * The services connect as portfolio_app with prepared statements off, as in production.
 */
const local = localSupabase();
const appClient = postgres(local.appDbUrl, { prepare: false, max: 2, onnotice: () => undefined });
const db = drizzle(appClient, { schema }) as unknown as Database;
const owner = postgres(local.dbUrl, { max: 1, onnotice: () => undefined });

afterAll(async () => {
  await appClient.end();
  await owner.end();
});

describe("services as portfolio_app on Supabase", () => {
  it("connects as the application role, not the owner", async () => {
    const [{ current_user }] = await appClient`SELECT current_user`;
    expect(current_user).toBe("portfolio_app");
  });

  it("seeds verified facts and is idempotent", async () => {
    await runSeed(db);
    await runSeed(db);
    const [{ count }] = await owner`SELECT count(*)::int AS count FROM education WHERE institution = 'FAST-NUCES'`;
    expect(count).toBe(1);
    const experience = await owner`SELECT role FROM experience ORDER BY role`;
    expect(experience.map((r) => r.role)).toEqual(["Backend Web Developer Intern", "React Developer Intern"]);
  });

  it("rate limits through an atomic upsert", async () => {
    const rule = { limit: 2, windowSeconds: 900 };
    await recordHit(db, "supabase:probe", 900);
    await recordHit(db, "supabase:probe", 900);
    await expect(assertWithinLimit(db, "supabase:probe", rule)).rejects.toBeInstanceOf(RateLimitError);
  });

  it("reorders featured projects inside one transaction", async () => {
    await db.update(schema.projects).set({ publication: "published" });
    const ids = (await db.select({ id: schema.projects.id }).from(schema.projects).limit(3)).map((r) => r.id);
    await setFeaturedProjects(db, ids);
    await setFeaturedProjects(db, [...ids].reverse());
    const rows = await db
      .select({ id: schema.projects.id })
      .from(schema.projects)
      .where(eq(schema.projects.isFeatured, true))
      .orderBy(schema.projects.featuredOrder);
    expect(rows.map((r) => r.id)).toEqual([...ids].reverse());
  });

  it("finds an allow-listed admin linked to a real auth user", async () => {
    const res = await fetch(`${local.apiUrl}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        apikey: local.serviceRoleKey,
        Authorization: `Bearer ${local.serviceRoleKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        email: `owner-${Date.now()}@example.com`,
        password: "owner-password-0123456789",
        email_confirm: true,
      }),
    });
    const user = await res.json();
    await owner`INSERT INTO admin_users (user_id, email) VALUES (${user.id}, ${user.email})`;
    expect((await findAdminByUserId(db, user.id))?.email).toBe(user.email);
    // The foreign key to auth.users rejects an id that is not a real user.
    await expect(
      owner`INSERT INTO admin_users (user_id, email) VALUES ('00000000-0000-4000-8000-000000000000', 'ghost@example.com')`,
    ).rejects.toThrow(/foreign key/i);
  });

  it("writes the keep-alive heartbeat", async () => {
    const at = await beat(db);
    expect(Math.abs(Date.now() - at.getTime())).toBeLessThan(60_000);
  });

  it("cannot create tables or reach the auth schema", async () => {
    await expect(appClient`CREATE TABLE public.app_made (id int)`).rejects.toThrow(/permission denied/i);
    await expect(appClient`SELECT * FROM auth.users`).rejects.toThrow(/permission denied/i);
  });
});
