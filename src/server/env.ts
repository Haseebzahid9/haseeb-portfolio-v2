import "server-only";
import { parseEnv, type Env } from "./env-schema";

let cached: Env | undefined;

/** Validated environment, read lazily on first use so a missing key fails the request that needs it. */
export function getEnv(): Env {
  if (cached) return cached;
  const result = parseEnv(process.env);
  if (!result.ok) {
    throw new Error(`Invalid environment. Copy .env.example to .env.local and fill in: ${result.problems.join("; ")}`);
  }
  cached = result.env;
  return cached;
}
