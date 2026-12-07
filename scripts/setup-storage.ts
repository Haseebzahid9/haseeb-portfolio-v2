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
  // Room for demo videos; the server still limits images to 8 MB.
  { name: "media", public: true, fileSizeLimit: "50MB" },
  { name: "media-staging", public: false, fileSizeLimit: "50MB" },
  { name: "resumes", public: false, fileSizeLimit: "5MB" },
  { name: "site", public: true, fileSizeLimit: "2MB" },
];
async function main() {
  for (const bucket of wanted) {
    const { name, ...options } = bucket;
    const { error } = await storage.createBucket(name, options);
    // An existing bucket gets the current limits.
    const failed = error && /already exists/i.test(error.message) ? (await storage.updateBucket(name, options)).error : error;
    if (failed) {
      console.error(`${name}: ${failed.message}`);
      process.exitCode = 1;
    } else console.log(`${name}: ${error ? "updated" : "created"}`);
  }
}

void main();
