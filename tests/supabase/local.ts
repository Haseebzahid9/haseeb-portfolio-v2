import { execSync } from "node:child_process";

/**
 * Connection details of the local Supabase stack (`npx supabase start`). Read from `supabase status` at run time,
 * so throwaway local keys are never written into the repository.
 */
export type LocalSupabase = {
  apiUrl: string;
  dbUrl: string;
  anonKey: string;
  serviceRoleKey: string;
  appDbUrl: string;
};

/** Password for the portfolio_app role in the local stack only. Real projects use a generated secret. */
export const LOCAL_APP_PASSWORD = "local-test-only-portfolio-app";

let cached: LocalSupabase | undefined;

export function localSupabase(): LocalSupabase {
  if (cached) return cached;
  let out: string;
  try {
    out = execSync("npx supabase status -o env", { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch {
    throw new Error("Local Supabase is not running. Start Docker Desktop, then run: npx supabase start");
  }
  const vars = Object.fromEntries(
    out
      .split(/\r?\n/)
      .map((line) => line.match(/^([A-Z_]+)="?(.*?)"?$/))
      .filter((m): m is RegExpMatchArray => m !== null)
      .map((m) => [m[1], m[2]]),
  );
  const pick = (...names: string[]) => {
    for (const n of names) if (vars[n]) return vars[n];
    throw new Error(`supabase status did not print any of: ${names.join(", ")}`);
  };
  const dbUrl = pick("DB_URL");
  const db = new URL(dbUrl);
  db.username = "portfolio_app";
  db.password = LOCAL_APP_PASSWORD;
  cached = {
    apiUrl: pick("API_URL"),
    dbUrl,
    anonKey: pick("ANON_KEY", "PUBLISHABLE_KEY"),
    serviceRoleKey: pick("SERVICE_ROLE_KEY", "SECRET_KEY"),
    appDbUrl: db.toString(),
  };
  return cached;
}
