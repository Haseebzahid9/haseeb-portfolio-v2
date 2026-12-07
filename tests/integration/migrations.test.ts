// @vitest-environment node
import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb } from "../helpers/db";

let pg: PGlite;
beforeAll(async () => {
  ({ pg } = await createTestDb());
});
afterAll(async () => {
  await pg.close();
});

const addProject = (slug: string, cols = "", vals = "") =>
  `INSERT INTO projects (slug, title${cols}) VALUES ('${slug}', 'Title'${vals})`;

describe("migrations from empty", () => {
  it("create every P0 table", async () => {
    const { rows } = await pg.query<{ tablename: string }>(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename",
    );
    const names = rows.map((r) => r.tablename);
    for (const t of [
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
    ]) {
      expect(names).toContain(t);
    }
  });

  it("enable row level security on every public table (DB-03)", async () => {
    const { rows } = await pg.query<{ tablename: string }>(
      "SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND NOT rowsecurity",
    );
    expect(rows).toEqual([]);
  });

  it("seed exactly one heartbeat row", async () => {
    const { rows } = await pg.query("SELECT id FROM system_heartbeat");
    expect(rows).toEqual([{ id: 1 }]);
  });
});

describe("client roles", () => {
  it("anon and authenticated cannot read or write any table", async () => {
    await pg.exec("CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN;");
    await pg.exec("INSERT INTO projects (slug, title) VALUES ('visible-only-to-app', 'Hidden')");
    for (const role of ["anon", "authenticated"]) {
      await pg.exec(`SET ROLE ${role}`);
      await expect(pg.query("SELECT * FROM projects")).rejects.toThrow(/permission denied/i);
      await expect(pg.query("SELECT * FROM messages")).rejects.toThrow(/permission denied/i);
      await expect(pg.exec("INSERT INTO projects (slug, title) VALUES ('hacked-slug', 'x')")).rejects.toThrow();
      await pg.exec("RESET ROLE");
    }
  });

  it("the application role can read and write through its policy", async () => {
    await pg.exec("SET ROLE portfolio_app");
    const { rows } = await pg.query("SELECT slug FROM projects WHERE slug = 'visible-only-to-app'");
    expect(rows).toHaveLength(1);
    await pg.exec("RESET ROLE");
  });

  it("a role with table privileges but no policy sees no rows", async () => {
    await pg.exec("CREATE ROLE stranger NOLOGIN; GRANT SELECT ON projects TO stranger;");
    await pg.exec("SET ROLE stranger");
    const { rows } = await pg.query("SELECT slug FROM projects");
    expect(rows).toEqual([]);
    await pg.exec("RESET ROLE");
  });
});

describe("constraints", () => {
  it("reject a malformed slug", async () => {
    await expect(pg.exec(addProject("Bad Slug"))).rejects.toThrow(/projects_slug_format/);
    await expect(pg.exec(addProject("ab"))).rejects.toThrow(/projects_slug_format/);
  });

  it("accept a valid slug and keep slugs unique", async () => {
    await pg.exec(addProject("banking-management-system"));
    await expect(pg.exec(addProject("banking-management-system"))).rejects.toThrow(/unique/i);
  });

  it("allow at most two featured positions and no duplicates (FR-070, Addendum 02 section 5.4)", async () => {
    for (let i = 1; i <= 2; i++) {
      await pg.exec(addProject(`featured-${i}`, ", is_featured, featured_order", `, true, ${i}`));
    }
    await expect(pg.exec(addProject("featured-3", ", is_featured, featured_order", ", true, 3"))).rejects.toThrow(
      /featured_order_rule/,
    );
    await expect(pg.exec(addProject("featured-dup", ", is_featured, featured_order", ", true, 2"))).rejects.toThrow(
      /unique/i,
    );
    await expect(pg.exec(addProject("not-featured-pos", ", featured_order", ", 3"))).rejects.toThrow(
      /featured_order_rule/,
    );
  });

  it("require alt text unless the image is decorative (FR-065)", async () => {
    const { rows } = await pg.query<{ id: string }>("SELECT id FROM projects WHERE slug = 'banking-management-system'");
    const id = rows[0].id;
    const insert = (cols: string, vals: string, width = 100) =>
      `INSERT INTO project_media (project_id, kind, storage_base, width, height, byte_size${cols}) VALUES ('${id}', 'diagram', 'p/x', ${width}, 100, 10${vals})`;
    await expect(pg.exec(insert("", ""))).rejects.toThrow(/alt_required/);
    await pg.exec(insert(", alt", ", 'Schema of the banking database'"));
    await pg.exec(insert(", is_decorative", ", true"));
    await expect(pg.exec(insert(", is_decorative", ", true", 7000))).rejects.toThrow(/width_range/);
  });

  it("allow tall full-page screenshots and demo videos, and nothing else that large", async () => {
    const { rows } = await pg.query<{ id: string }>("SELECT id FROM projects WHERE slug = 'banking-management-system'");
    const id = rows[0].id;
    const insert = (kind: string, height: number, bytes: number) =>
      `INSERT INTO project_media (project_id, kind, storage_base, width, height, byte_size, alt) VALUES ('${id}', '${kind}', 'p/y', 1440, ${height}, ${bytes}, 'Alt text')`;
    await pg.exec(insert("fullpage_screenshot", 12000, 2_000_000));
    await pg.exec(insert("demo_video", 720, 30_000_000));
    await expect(pg.exec(insert("fullpage_screenshot", 16500, 2_000_000))).rejects.toThrow(/height_range/);
    await expect(pg.exec(insert("diagram", 12000, 2_000_000))).rejects.toThrow(/height_range/);
    await expect(pg.exec(insert("diagram", 700, 30_000_000))).rejects.toThrow(/byte_size/);
    await expect(pg.exec(insert("demo_video", 720, 60_000_000))).rejects.toThrow(/byte_size/);
  });

  it("accept the privacy, terms and hero label settings and reject unknown keys", async () => {
    for (const key of ["privacy", "terms", "hero_labels"]) {
      await pg.exec(`INSERT INTO site_settings (key, value) VALUES ('${key}', '{}')`);
    }
    await expect(pg.exec("INSERT INTO site_settings (key, value) VALUES ('made_up', '{}')")).rejects.toThrow(/key_list/);
  });

  it("carry a needs_review flag that defaults to false on every content table", async () => {
    for (const table of ["projects", "experience", "education", "skills", "certifications", "site_settings"]) {
      const { rows } = await pg.query<{ column_default: string; is_nullable: string }>(
        `SELECT column_default, is_nullable FROM information_schema.columns WHERE table_name = '${table}' AND column_name = 'needs_review'`,
      );
      expect(rows, table).toEqual([{ column_default: "false", is_nullable: "NO" }]);
    }
  });

  it("allow only one current resume (FR-091)", async () => {
    await pg.exec(
      "INSERT INTO resumes (label, storage_path, byte_size, is_current) VALUES ('A', 'resumes/a.pdf', 10, true)",
    );
    await expect(
      pg.exec(
        "INSERT INTO resumes (label, storage_path, byte_size, is_current) VALUES ('B', 'resumes/b.pdf', 10, true)",
      ),
    ).rejects.toThrow(/unique/i);
    await pg.exec(
      "INSERT INTO resumes (label, storage_path, byte_size, is_current) VALUES ('B', 'resumes/b.pdf', 10, false)",
    );
  });

  it("check experience end dates (FR-074)", async () => {
    const base = "INSERT INTO experience (role, organisation, start_month, end_month, is_current) VALUES ('R', 'O',";
    await expect(pg.exec(`${base} '2026-06-01', NULL, false)`)).rejects.toThrow(/current_rule/);
    await expect(pg.exec(`${base} '2026-06-01', '2026-08-01', true)`)).rejects.toThrow(/current_rule/);
    await expect(pg.exec(`${base} '2026-08-01', '2026-06-01', false)`)).rejects.toThrow(/current_rule/);
    await pg.exec(`${base} '2026-06-01', '2026-08-01', false)`);
    await pg.exec(`${base} '2026-09-01', NULL, true)`);
  });

  it("check message length, search column and case-insensitive email (3.11)", async () => {
    const ins = (body: string) =>
      `INSERT INTO messages (name, email, body) VALUES ('Sara Ahmed', 'Sara@Example.com', '${body}')`;
    await expect(pg.exec(ins("short"))).rejects.toThrow(/body_length/);
    await pg.exec(ins("We have a backend internship opening."));
    const hit = await pg.query("SELECT 1 FROM messages WHERE search_tsv @@ to_tsquery('simple', 'internship')");
    expect(hit.rows).toHaveLength(1);
    const found = await pg.query("SELECT 1 FROM messages WHERE email = 'sara@example.com'");
    expect(found.rows).toHaveLength(1);
  });
});

describe("triggers and deferred constraints", () => {
  it("update updated_at on change", async () => {
    await pg.exec("INSERT INTO projects (slug, title, updated_at) VALUES ('touch-me', 'T', '2020-01-01')");
    await pg.exec("UPDATE projects SET title = 'T2' WHERE slug = 'touch-me'");
    const { rows } = await pg.query<{ fresh: boolean }>(
      "SELECT updated_at > '2021-01-01' AS fresh FROM projects WHERE slug = 'touch-me'",
    );
    expect(rows[0].fresh).toBe(true);
  });

  it("let section order swap inside one transaction (3.3)", async () => {
    const { rows } = await pg.query<{ id: string }>("SELECT id FROM projects WHERE slug = 'touch-me'");
    const pid = rows[0].id;
    await pg.exec(
      `INSERT INTO project_sections (project_id, type, sort_order) VALUES ('${pid}', 'overview', 1), ('${pid}', 'problem', 2)`,
    );
    await pg.exec(`BEGIN;
      UPDATE project_sections SET sort_order = 2 WHERE project_id = '${pid}' AND type = 'overview';
      UPDATE project_sections SET sort_order = 1 WHERE project_id = '${pid}' AND type = 'problem';
    COMMIT;`);
    const order = await pg.query<{ type: string }>(
      `SELECT type FROM project_sections WHERE project_id = '${pid}' ORDER BY sort_order`,
    );
    expect(order.rows.map((r) => r.type)).toEqual(["problem", "overview"]);
  });

  it("cascade project deletion to sections (DB-05)", async () => {
    const { rows } = await pg.query<{ id: string }>("SELECT id FROM projects WHERE slug = 'touch-me'");
    await pg.exec(`DELETE FROM projects WHERE id = '${rows[0].id}'`);
    const left = await pg.query("SELECT 1 FROM project_sections WHERE project_id = $1", [rows[0].id]);
    expect(left.rows).toEqual([]);
  });

  it("block deleting a skill or category that is in use (5, 6)", async () => {
    await pg.exec("INSERT INTO skill_categories (name, slug) VALUES ('Backend', 'backend')");
    await pg.exec(
      "INSERT INTO skills (category_id, name, slug) SELECT id, 'Node.js', 'nodejs' FROM skill_categories WHERE slug = 'backend'",
    );
    await pg.exec(
      "INSERT INTO project_skills (project_id, skill_id) SELECT p.id, s.id FROM projects p, skills s WHERE p.slug = 'banking-management-system' AND s.slug = 'nodejs'",
    );
    await expect(pg.exec("DELETE FROM skills WHERE slug = 'nodejs'")).rejects.toThrow(/foreign key/i);
    await expect(pg.exec("DELETE FROM skill_categories WHERE slug = 'backend'")).rejects.toThrow(/foreign key/i);
  });
});
