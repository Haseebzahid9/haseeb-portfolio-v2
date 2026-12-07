import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("admin access (E2E-07, FR-053)", () => {
  test("signed-out visitors are redirected from /admin to the login page", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin$/);
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  });

  test("a deep admin link keeps its destination in next", async ({ page }) => {
    await page.goto("/admin/projects");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fprojects$/);
  });

  test("the Visitors report and its CSV export need a signed-in owner (Addendum 02 section 7)", async ({ page, request }) => {
    await page.goto("/admin/visitors");
    await expect(page).toHaveURL(/\/admin\/login\?next=%2Fadmin%2Fvisitors$/);
    const response = await request.get("/api/v1/admin/analytics/export?kind=events&range=7d");
    expect(response.status()).toBe(401);
  });

  test("admin responses are not cached or indexed (SEC-15)", async ({ request }) => {
    const response = await request.get("/admin/login");
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(await response.text()).toContain('name="robots" content="noindex, nofollow"');
  });

  test("admin API rejects a signed-out request with 401 and an error envelope", async ({ request }) => {
    const response = await request.get("/api/v1/admin/auth/session");
    expect(response.status()).toBe(401);
    const body = await response.json();
    expect(body.error.code).toBe("UNAUTHENTICATED");
    expect(body.error.requestId).toMatch(/^req_/);
    expect(response.headers()["x-request-id"]).toBe(body.error.requestId);
  });

  test("login rejects a cross-origin request with 403", async ({ request }) => {
    const response = await request.post("/api/v1/admin/auth/login", {
      headers: { origin: "https://evil.example" },
      data: { email: "a@b.co", password: "x" },
    });
    expect(response.status()).toBe(403);
    expect((await response.json()).error.code).toBe("ORIGIN_MISMATCH");
  });

  test("login rejects invalid input with 422 and field messages", async ({ request }) => {
    const response = await request.post("/api/v1/admin/auth/login", {
      headers: { origin: "http://localhost:3000" },
      data: { email: "not-an-email", password: "" },
    });
    expect(response.status()).toBe(422);
    const { error } = await response.json();
    expect(error.fields.email).toBeTruthy();
    expect(error.fields.password).toBeTruthy();
  });
});

test.describe("login page", () => {
  test("has no serious accessibility violations", async ({ page }) => {
    await page.goto("/admin/login");
    await expect(page.getByLabel(/Email/)).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, serious.map((v) => v.id).join(", ")).toEqual([]);
  });

  test("shows inline errors, keeps input and moves focus to the first invalid field (FR-032 pattern)", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.getByLabel(/Password/).fill("something");
    await page.getByRole("button", { name: "Sign in" }).click();
    const email = page.getByLabel(/Email/);
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Enter your email address.")).toBeVisible();
    await expect(page.getByLabel(/Password/)).toHaveValue("something");
  });

  test("works by keyboard alone and shows the forbidden message", async ({ page }) => {
    await page.goto("/admin/login?error=forbidden");
    await expect(page.locator("main").getByRole("alert")).toHaveText("This account does not have access.");
    await page.keyboard.press("Tab");
    await expect(page.getByLabel(/Email/)).toBeFocused();
  });

  test("login page still renders when next points off-site (the redirect itself is covered by safeNext tests)", async ({
    page,
  }) => {
    await page.goto("/admin/login?next=https%3A%2F%2Fevil.example");
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  });
});
