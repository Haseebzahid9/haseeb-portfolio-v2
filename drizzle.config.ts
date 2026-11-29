import { defineConfig } from "drizzle-kit";

// Migrations run from CI or a developer machine with the direct (non-pooled) connection string.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/server/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL_DIRECT ?? "postgres://localhost:5432/placeholder" },
  strict: true,
});
