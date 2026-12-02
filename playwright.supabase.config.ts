import { defineConfig, devices } from "@playwright/test";
import { localSupabase } from "./tests/supabase/local";

// Real sign-in against the local Supabase stack (E2E-07). Run: npx supabase start, then npm run test:e2e:supabase
const local = localSupabase();
const PORT = 3100;

export default defineConfig({
  testDir: "./tests/e2e-supabase",
  fullyParallel: false,
  workers: 1,
  reporter: process.env.CI ? "github" : "list",
  globalSetup: "./tests/supabase/global-setup.ts",
  use: { baseURL: `http://localhost:${PORT}`, trace: "on-first-retry" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx next dev -p ${PORT}`,
    url: `http://localhost:${PORT}/admin/login`,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      NEXT_PUBLIC_SITE_URL: `http://localhost:${PORT}`,
      NEXT_PUBLIC_SUPABASE_URL: local.apiUrl,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: local.anonKey,
      SUPABASE_SERVICE_ROLE_KEY: local.serviceRoleKey,
      DATABASE_URL: local.appDbUrl,
      IP_HASH_SALT: "local-e2e-salt-0123456789",
      CRON_SECRET: "local-e2e-cron-0123456789",
    },
  },
});
