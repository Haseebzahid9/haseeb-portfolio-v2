import { createClient } from "@supabase/supabase-js";

// Creates the four storage buckets if they are missing (SYSTEM_ARCHITECTURE section 8). Safe to run again.
//   npm run storage:setup
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set (see .env.local).");
  process.exit(1);
}
const storage = createClient(url, key, { auth: { persistSession: false } }).storage;
const wanted = [
  { name: "media", public: true, fileSizeLimit: "2MB" },
  { name: "media-staging", public: false, fileSizeLimit: "8MB" },
  { name: "resumes", public: false, fileSizeLimit: "5MB" },
  { name: "site", public: true, fileSizeLimit: "2MB" },
];
async function main() {
  for (const bucket of wanted) {
    const { name, ...options } = bucket;
    const { error } = await storage.createBucket(name, options);
    if (error && !/already exists/i.test(error.message)) {
      console.error(`${name}: ${error.message}`);
      process.exitCode = 1;
    } else console.log(`${name}: ${error ? "exists" : "created"}`);
  }
}

void main();
