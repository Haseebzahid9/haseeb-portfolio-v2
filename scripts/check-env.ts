import { parseEnv } from "../src/server/env-schema";

/**
 * Runs before `next build` (npm prebuild). On Vercel or when ENFORCE_ENV=1 a missing variable fails the build
 * (DEP-03). On a developer machine it only warns, so the app can be built before keys exist.
 */
const result = parseEnv(process.env);
if (result.ok) {
  console.log("Environment check passed.");
} else {
  const enforce = process.env.VERCEL === "1" || process.env.ENFORCE_ENV === "1";
  console.error(`${enforce ? "Error" : "Warning"}: invalid environment:\n  ${result.problems.join("\n  ")}`);
  if (enforce) process.exit(1);
}
