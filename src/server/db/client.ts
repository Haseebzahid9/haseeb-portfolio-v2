import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import postgres from "postgres";
import { getEnv } from "@/server/env";
import * as schema from "./schema";

/** Any Drizzle Postgres database over this schema: the real client, or an in-process one in tests. */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

let db: Database | undefined;

/**
 * Pooled connection as the portfolio_app role. Prepared statements are off because the Supabase transaction
 * pooler does not support them (SYSTEM_ARCHITECTURE 6). Created on first use.
 */
export function getDb(): Database {
  if (!db) {
    const client = postgres(getEnv().DATABASE_URL, { prepare: false, max: 5, idle_timeout: 20 });
    db = drizzle(client, { schema });
  }
  return db;
}
