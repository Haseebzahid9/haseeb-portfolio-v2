import { execSync } from "node:child_process";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { LOCAL_APP_PASSWORD, localSupabase } from "./local";

/**
 * Runs once before the Supabase suite: wipes the local database, applies drizzle/ migrations the same way
 * `npm run db:migrate` does on a real project, and gives portfolio_app a local-only login.
 */
export default async function setup() {
  const local = localSupabase();
  execSync("npx supabase db reset --no-seed", { stdio: "ignore" });

  const client = postgres(local.dbUrl, { max: 1, onnotice: () => undefined });
  try {
    await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
    await client.unsafe(`ALTER ROLE portfolio_app WITH LOGIN PASSWORD '${LOCAL_APP_PASSWORD}'`);
  } finally {
    await client.end();
  }
}
