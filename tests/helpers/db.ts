import { PGlite } from "@electric-sql/pglite";
import { citext } from "@electric-sql/pglite/contrib/citext";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import * as schema from "@/server/db/schema";

/** In-process Postgres with every migration applied from empty (roadmap Phase 2 definition of done). */
export async function createTestDb() {
  const pg = new PGlite({ extensions: { citext } });
  const db = drizzle(pg, { schema });
  await migrate(db, { migrationsFolder: "./drizzle" });
  return { pg, db };
}
