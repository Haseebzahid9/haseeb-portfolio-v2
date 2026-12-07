import postgres from "postgres";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { localSupabase } from "./local";

/**
 * Roadmap Phase 2 definition of done: the anon key cannot read any table via PostgREST (tested).
 * Runs against the real Supabase stack: PostgREST, GoTrue and Supabase's own roles and default grants.
 */
const local = localSupabase();
const owner = postgres(local.dbUrl, { max: 1, onnotice: () => undefined });

const P0_TABLES = [
  "admin_users",
  "projects",
  "project_sections",
  "project_media",
  "project_related",
  "skill_categories",
  "skills",
  "project_skills",
  "experience",
  "experience_skills",
  "education",
  "messages",
  "site_settings",
  "resumes",
  "rate_limit_buckets",
  "system_heartbeat",
  "certifications",
  "analytics_sessions",
  "analytics_events",
  "analytics_daily",
  "admin_activity",
  "assistant_messages",
];

let userToken = "";

beforeAll(async () => {
  // One row in every table the anon key might try to read, written as the migration owner.
  await owner.unsafe(`
    INSERT INTO projects (slug, title, publication) VALUES ('rls-probe', 'RLS probe', 'published');
    INSERT INTO certifications (name, issuer) VALUES ('RLS probe', 'RLS probe');
    INSERT INTO messages (name, email, body) VALUES ('Probe', 'probe@example.com', 'Private message body for the RLS test.');
    INSERT INTO site_settings (key, value) VALUES ('contact', '{"notificationEmail":"private@example.com"}')
      ON CONFLICT (key) DO UPDATE SET value = excluded.value;
    INSERT INTO rate_limit_buckets (key, window_start, expires_at) VALUES ('probe', now(), now() + interval '1 hour');
  `);

  // A real signed-in Supabase user who is not an admin.
  const email = `reader-${Date.now()}@example.com`;
  const password = "reader-password-0123456789";
  const created = await fetch(`${local.apiUrl}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: local.serviceRoleKey,
      Authorization: `Bearer ${local.serviceRoleKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ email, password, email_confirm: true }),
  });
  expect(created.status).toBe(200);
  const signedIn = await fetch(`${local.apiUrl}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: { apikey: local.anonKey, "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  expect(signedIn.status).toBe(200);
  userToken = (await signedIn.json()).access_token;
});

afterAll(async () => {
  await owner.end();
});

async function restGet(table: string, bearer: string) {
  const res = await fetch(`${local.apiUrl}/rest/v1/${table}?select=*`, {
    headers: { apikey: local.anonKey, Authorization: `Bearer ${bearer}` },
  });
  const text = await res.text();
  return { status: res.status, text };
}

/** Readable means a 2xx response carrying at least one row. Anything else is a refusal. */
function exposesRows({ status, text }: { status: number; text: string }) {
  if (status < 200 || status >= 300) return false;
  try {
    const body = JSON.parse(text);
    return Array.isArray(body) && body.length > 0;
  } catch {
    return false;
  }
}

describe("migrations on real Supabase", () => {
  it("add the admin_users foreign key to auth.users", async () => {
    const rows = await owner`SELECT 1 FROM pg_constraint WHERE conname = 'admin_users_user_id_fk'`;
    expect(rows).toHaveLength(1);
  });

  it("leave every public table with RLS on and no privileges for anon or authenticated", async () => {
    const noRls = await owner`SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity`;
    expect(noRls).toEqual([]);
    const grants = await owner`
      SELECT table_name, grantee, privilege_type FROM information_schema.role_table_grants
      WHERE table_schema = 'public' AND grantee IN ('anon', 'authenticated')`;
    expect(grants).toEqual([]);
  });
});

describe("anon key through PostgREST (DB-03)", () => {
  it.each(P0_TABLES)("cannot read %s", async (table) => {
    const result = await restGet(table, local.anonKey);
    expect(exposesRows(result), `${table}: HTTP ${result.status} ${result.text.slice(0, 120)}`).toBe(false);
    expect(result.text).not.toContain("private@example.com");
    expect(result.text).not.toContain("Private message body");
  });

  it("cannot insert a message or a project", async () => {
    for (const [table, row] of [
      ["messages", { name: "Spam", email: "spam@example.com", body: "Inserted with the anon key directly." }],
      ["projects", { slug: "anon-insert", title: "Anon insert" }],
    ] as const) {
      const res = await fetch(`${local.apiUrl}/rest/v1/${table}`, {
        method: "POST",
        headers: {
          apikey: local.anonKey,
          Authorization: `Bearer ${local.anonKey}`,
          "content-type": "application/json",
        },
        body: JSON.stringify(row),
      });
      expect(res.status, table).toBeGreaterThanOrEqual(400);
    }
    const leaked = await owner`SELECT 1 FROM projects WHERE slug = 'anon-insert'`;
    expect(leaked).toHaveLength(0);
  });

  it("cannot call the hardening function as RPC", async () => {
    const res = await fetch(`${local.apiUrl}/rest/v1/rpc/harden_public_tables`, {
      method: "POST",
      headers: { apikey: local.anonKey, Authorization: `Bearer ${local.anonKey}`, "content-type": "application/json" },
      body: "{}",
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});

describe("a signed-in Supabase user who is not an admin", () => {
  it.each(P0_TABLES)("cannot read %s either", async (table) => {
    const result = await restGet(table, userToken);
    expect(exposesRows(result), `${table}: HTTP ${result.status}`).toBe(false);
  });
});

describe("sign-ups disabled (SEC-03)", () => {
  it("refuses a public sign-up", async () => {
    const res = await fetch(`${local.apiUrl}/auth/v1/signup`, {
      method: "POST",
      headers: { apikey: local.anonKey, "content-type": "application/json" },
      body: JSON.stringify({ email: `stranger-${Date.now()}@example.com`, password: "stranger-password-0123" }),
    });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });
});

describe("future tables", () => {
  it("are not granted to anon by default, so a forgotten harden call does not expose them", async () => {
    await owner`CREATE TABLE public.future_probe (id int)`;
    try {
      const grants = await owner`
        SELECT grantee FROM information_schema.role_table_grants
        WHERE table_schema = 'public' AND table_name = 'future_probe' AND grantee IN ('anon', 'authenticated')`;
      expect(grants).toEqual([]);
      await owner`SELECT harden_public_tables()`;
      const [{ rowsecurity }] = await owner`SELECT rowsecurity FROM pg_tables WHERE tablename = 'future_probe'`;
      expect(rowsecurity).toBe(true);
    } finally {
      await owner`DROP TABLE public.future_probe`;
    }
  });
});
