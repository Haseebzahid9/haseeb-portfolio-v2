import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/server/db/schema";
import { runSeed } from "../src/server/db/seed";

// Run with the direct connection string as the migration owner: npm run db:seed
const url = process.env.DATABASE_URL_DIRECT;
if (!url) {
  console.error("DATABASE_URL_DIRECT is not set. Add it to .env.local (see .env.example).");
  process.exit(1);
}

const client = postgres(url, { max: 1 });
const db = drizzle(client, { schema });
runSeed(db as never)
  .then((result) => console.log(`Seed complete: ${result.categories} categories, ${result.skills} skills.`))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => client.end());
