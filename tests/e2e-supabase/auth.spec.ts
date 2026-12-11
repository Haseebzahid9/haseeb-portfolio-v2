import { expect, test, type APIRequestContext } from "@playwright/test";
import postgres from "postgres";
import { localSupabase } from "../supabase/local";

/** E2E-07 and US-10 with real Supabase Auth: allow-listed owner, refused stranger, sign-out, rate limit. */
const local = localSupabase();
const stamp = Date.now();
const OWNER = { email: `owner-${stamp}@example.com`, password: "owner-password-0123456789" };
const STRANGER = { email: `stranger-${stamp}@example.com`, password: "stranger-password-0123456789" };

async function createUser(user: { email: string; password: string }): Promise<string> {
  const res = await fetch(`${local.apiUrl}/auth/v1/admin/users`, {
    method: "POST",
    headers: {
      apikey: local.serviceRoleKey,
      Authorization: `Bearer ${local.serviceRoleKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ ...user, email_confirm: true }),
  });
  expect(res.status).toBe(200);
  return (await res.json()).id;
}

test.beforeAll(async () => {
  const ownerId = await createUser(OWNER);
  await createUser(STRANGER);
  const sql = postgres(local.dbUrl, { max: 1, onnotice: () => undefined });
  await sql`INSERT INTO admin_users (user_id, email) VALUES (${ownerId}, ${OWNER.email})`;
  await sql.end();
});

async function signInThroughForm(page: import("@playwright/test").Page, user: { email: string; password: string }) {
  await page.goto("/haseebali1977/login");
  await page.getByLabel(/Email/).fill(user.email);
  await page.getByLabel(/Password/).fill(user.password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

const session = (request: APIRequestContext) => request.get("/api/v1/admin/auth/session");

test("the allow-listed owner signs in and reaches the dashboard (FR-051, FR-052)", async ({ page }) => {
  await signInThroughForm(page, OWNER);
  // The dev server compiles /haseebali1977 on this first visit.
  await expect(page).toHaveURL(/\/haseebali1977$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await expect(page.getByText(OWNER.email)).toBeVisible();

  const res = await session(page.request);
  expect(res.status()).toBe(200);
  expect((await res.json()).data.email).toBe(OWNER.email);

  // Session cookies are HttpOnly and SameSite=Lax (SEC-04).
  const authCookies = (await page.context().cookies()).filter((c) => c.name.startsWith("sb-"));
  expect(authCookies.length).toBeGreaterThan(0);
  for (const c of authCookies) {
    expect(c.httpOnly, c.name).toBe(true);
    expect(c.sameSite, c.name).toBe("Lax");
  }
});

test("a deep link returns to its page after sign-in", async ({ page }) => {
  await page.goto("/haseebali1977/login?next=%2Fhaseebali1977%3Ffrom%3Ddeep-link");
  await page.getByLabel(/Email/).fill(OWNER.email);
  await page.getByLabel(/Password/).fill(OWNER.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/haseebali1977$/);
});

test("sign out ends the session (FR-056)", async ({ page }) => {
  await signInThroughForm(page, OWNER);
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/haseebali1977\/login/);
  expect((await session(page.request)).status()).toBe(401);
  await page.goto("/haseebali1977");
  await expect(page).toHaveURL(/\/$/);
});

test("a valid Supabase account that is not allow-listed is refused and keeps no session (FR-053, E2E-07)", async ({
  page,
}) => {
  await signInThroughForm(page, STRANGER);
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("This account does not have access.");
  await expect(page).toHaveURL(/\/haseebali1977\/login/);
  expect((await session(page.request)).status()).toBe(401);
  await page.goto("/haseebali1977");
  await expect(page).toHaveURL(/\/$/);
});

test("a wrong password shows the generic message (FR-054)", async ({ page }) => {
  await signInThroughForm(page, { email: OWNER.email, password: "wrong-password-000000" });
  await expect(page.getByRole("main").getByRole("alert")).toHaveText("Email or password is incorrect");
});

test("five failed attempts from one address are followed by 429 (FR-055)", async ({ request }) => {
  const headers = { origin: "http://localhost:3100", "x-forwarded-for": "203.0.113.200" };
  for (let i = 0; i < 5; i++) {
    const res = await request.post("/api/v1/admin/auth/login", {
      headers,
      data: { email: `nobody-${i}@example.com`, password: "wrong-password-000000" },
    });
    expect(res.status()).toBe(401);
  }
  const blocked = await request.post("/api/v1/admin/auth/login", { headers, data: OWNER });
  expect(blocked.status()).toBe(429);
  expect(Number(blocked.headers()["retry-after"])).toBeGreaterThan(0);
});

test("a cross-origin login is refused even with correct credentials (SEC-05)", async ({ request }) => {
  const res = await request.post("/api/v1/admin/auth/login", {
    headers: { origin: "https://evil.example" },
    data: OWNER,
  });
  expect(res.status()).toBe(403);
});
