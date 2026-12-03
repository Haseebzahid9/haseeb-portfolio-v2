import { execSync } from "node:child_process";
import postgres from "postgres";
import setup from "./global-setup";
import { localSupabase } from "./local";

/**
 * Prepares the database for the browser tests before the dev server starts: Playwright starts the server
 * ahead of any global setup, and the server caches what it reads. Loads the real seed (verified facts) plus
 * throwaway project fixtures, which are not content about the owner.
 */
async function prepare() {
  await setup();
  const local = localSupabase();
  execSync("npm run db:seed", {
    stdio: "ignore",
    env: {
      ...process.env,
      NEXT_PUBLIC_SITE_URL: "http://localhost:3100",
      NEXT_PUBLIC_SUPABASE_URL: local.apiUrl,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: local.anonKey,
      SUPABASE_SERVICE_ROLE_KEY: local.serviceRoleKey,
      DATABASE_URL: local.dbUrl,
      DATABASE_URL_DIRECT: local.dbUrl,
      IP_HASH_SALT: "local-e2e-salt-0123456789",
      CRON_SECRET: "local-e2e-cron-0123456789",
    },
  });
  const sql = postgres(local.dbUrl, { max: 1, onnotice: () => undefined });
  const [category] = await sql`
    INSERT INTO skill_categories (name, slug, sort_order) VALUES ('Fixture group', 'fixture-group', 99) RETURNING id`;
  const [alpha] = await sql`
    INSERT INTO skills (category_id, name, slug) VALUES (${category.id}, 'Alpha', 'alpha') RETURNING id`;
  const [beta] = await sql`
    INSERT INTO skills (category_id, name, slug) VALUES (${category.id}, 'Beta', 'beta') RETURNING id`;
  // An 80-character title exercises long-content resilience (UI_UX 17).
  const long = "Fixture project with a deliberately long title that keeps going to eighty chars";
  for (const [index, [slug, title, skill, publication]] of [
    ["fixture-one", long, alpha.id, "published"],
    ["fixture-two", "Fixture two", beta.id, "published"],
    ["fixture-draft", "Fixture draft", beta.id, "draft"],
  ].entries()) {
    const [project] = await sql`
      INSERT INTO projects (slug, title, publication, sort_order, published_at)
      VALUES (${slug}, ${title}, ${publication}, ${index + 10}, now()) RETURNING id`;
    await sql`INSERT INTO project_skills (project_id, skill_id, is_primary) VALUES (${project.id}, ${skill}, true)`;
  }
  await sql.end();
}

prepare().catch((error) => {
  console.error(error);
  process.exit(1);
});
