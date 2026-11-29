import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "../src/server/db/schema";
import { addAdmin } from "../src/server/services/admin-users";

// One-off, after creating the owner account in the Supabase dashboard (sign-ups stay disabled):
//   npm run db:add-admin -- <auth user id> <email>
const [userId, email] = process.argv.slice(2);
const url = process.env.DATABASE_URL_DIRECT;
if (!url || !userId || !email) {
  console.error("Usage: DATABASE_URL_DIRECT must be set, then: npm run db:add-admin -- <auth user id> <email>");
  process.exit(1);
}

const client = postgres(url, { max: 1 });
addAdmin(drizzle(client, { schema }) as never, userId, email)
  .then(() => console.log("Admin added."))
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => client.end());
