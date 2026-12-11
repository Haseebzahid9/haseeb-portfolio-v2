import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("admin access (E2E-07, FR-053)", () => {
  test("the old /admin address does not exist", async ({ request }) => {
    for (const path of ["/admin", "/admin/login", "/admin/projects"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
  });

  test("signed-out visitors are sent to the homepage from the owner area", async ({ page }) => {
    for (const path of ["/haseebali1977", "/haseebali1977/projects"]) {
      await page.goto(path);
      await expect(page, path).toHaveURL(/\/$/);
    }
  });

  test("the Visitors report and its CSV export need a signed-in owner (Addendum 02 section 7)", async ({
    page,
    request,
  }) => {
    await page.goto("/haseebali1977/visitors");
    await expect(page).toHaveURL(/\/$/);
    const response = await request.get("/api/v1/admin/analytics/export?kind=events&range=7d");
    expect(response.status()).toBe(401);
  });

  test("admin responses are not cached or indexed (SEC-15)", async ({ request }) => {
    const response = await request.get("/haseebali1977/login");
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
    await page.goto("/haseebali1977/login");
    await expect(page.getByLabel(/Email/)).toBeVisible();
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, serious.map((v) => v.id).join(", ")).toEqual([]);
  });

  test("uses portfolio identity and offers only owner sign-in", async ({ page }) => {
    await page.goto("/haseebali1977/login");
    await expect(page.getByRole("heading", { name: "Welcome back", level: 1 })).toBeVisible();
    await expect(page.getByText("Sign in to access your admin dashboard.")).toBeVisible();
    const portrait = page.getByRole("img", { name: "Haseeb Raza", exact: true });
    await expect(portrait).toBeVisible();
    await expect(portrait).toHaveAttribute("src", /admin-profile\.jpeg/);
    await expect(page.getByLabel(/Email/)).toBeVisible();
    await expect(page.getByLabel(/Password/)).toBeVisible();
    await expect(page.getByText(/sign up|create account/i)).toHaveCount(0);
    await expect(page.getByRole("link", { name: /forgot password/i })).toHaveCount(0);
    await expect(page.getByLabel(/Email/)).toHaveValue("");
    await expect(page.getByLabel(/Password/)).toHaveValue("");
  });

  test("keeps branding text inside the navy panel and outside the curved divider", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop and tablet dimensions cover the divider layout.");
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/haseebali1977/login");

    const branding = page.locator(".admin-login-branding");
    const content = page.locator(".admin-login-brand-content");
    const copy = page.locator(".admin-login-brand-copy");
    const description = page.locator(".admin-login-brand-description");
    const curve = page.locator(".admin-login-curve");

    await expect
      .poll(() => content.evaluate((element) => getComputedStyle(element).paddingRight))
      .toBe("35px");
    await expect
      .poll(() => copy.evaluate((element) => getComputedStyle(element).overflowWrap))
      .toBe("break-word");
    await expect(description).toHaveCSS("max-width", "580px");

    const [brandingBounds, copyBounds, curveBounds] = await Promise.all([
      branding.boundingBox(),
      copy.boundingBox(),
      curve.boundingBox(),
    ]);
    if (!brandingBounds || !copyBounds || !curveBounds) {
      throw new Error("Branding overflow geometry is incomplete.");
    }
    expect(copyBounds.x + copyBounds.width).toBeLessThan(curveBounds.x);
    expect(copyBounds.x + copyBounds.width).toBeLessThanOrEqual(brandingBounds.x + brandingBounds.width);
  });

  test("centers the portrait below the wordmark with responsive sizing and natural framing", async ({
    page,
    isMobile,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/haseebali1977/login");

    const branding = page.locator(".admin-login-branding");
    const logo = branding.getByRole("img", { name: "Haseeb Raza Portfolio" });
    const wordmark = branding.locator(".admin-login-brand-wordmark");
    const portrait = branding.locator(".admin-login-portrait-frame");
    const portraitImage = branding.locator(".admin-login-portrait");
    const welcome = branding.getByRole("heading", { name: "Welcome back, Haseeb." });
    const description = branding.getByText("Manage your projects, messages, and portfolio content in one place.");

    await expect(logo).toBeVisible();
    await expect(wordmark.getByText("Haseeb Raza Portfolio", { exact: true })).toBeVisible();
    const wordmarkBounds = await wordmark.boundingBox();
    const portraitBounds = await portrait.boundingBox();
    const welcomeBounds = await welcome.boundingBox();
    const descriptionBounds = await description.boundingBox();
    const brandingBounds = await branding.boundingBox();
    if (!wordmarkBounds || !portraitBounds || !welcomeBounds || !descriptionBounds || !brandingBounds) {
      throw new Error("The branding hierarchy has incomplete layout bounds.");
    }

    expect(Math.round(portraitBounds.width)).toBe(isMobile ? 140 : 180);
    expect(wordmarkBounds.y).toBeLessThan(portraitBounds.y);
    expect(portraitBounds.y).toBeLessThan(welcomeBounds.y);
    expect(welcomeBounds.y).toBeLessThan(descriptionBounds.y);
    await expect(welcome).toHaveCSS("white-space", isMobile ? "normal" : "nowrap");
    expect(Math.abs(portraitBounds.x + portraitBounds.width / 2 - (brandingBounds.x + brandingBounds.width / 2))).toBeLessThanOrEqual(1);
    await expect(portraitImage).toHaveCSS("object-fit", "contain");
    await expect(portraitImage).toHaveCSS("object-position", "50% 50%");

    await page.setViewportSize({ width: 768, height: 1024 });
    await expect.poll(() => portrait.evaluate((element) => Math.round(element.getBoundingClientRect().width))).toBe(160);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect.poll(() => portrait.evaluate((element) => Math.round(element.getBoundingClientRect().width))).toBe(140);
  });

  test("uses the approved pill controls and branded sign-in treatment", async ({ page }) => {
    await page.goto("/haseebali1977/login");

    const email = page.getByLabel(/Email/);
    const password = page.getByLabel(/Password/);
    const signIn = page.getByRole("button", { name: "Sign In" });

    await expect(email).toHaveAttribute("placeholder", "Enter your email address");
    await expect(page.locator(".admin-login-field-leading svg")).toHaveCount(2);
    await expect
      .poll(() => email.evaluate((element) => getComputedStyle(element).borderRadius))
      .toBe("999px");
    await expect
      .poll(() => password.evaluate((element) => getComputedStyle(element).borderRadius))
      .toBe("999px");
    await expect
      .poll(() => signIn.evaluate((element) => getComputedStyle(element).borderRadius))
      .toBe("999px");
    await expect
      .poll(() => signIn.evaluate((element) => getComputedStyle(element).backgroundImage))
      .toContain("linear-gradient");
    await expect(signIn.locator("svg")).toHaveCount(1);
  });

  test("adds subtle pointer parallax to the branding panel on desktop", async ({ page, isMobile }) => {
    test.skip(isMobile, "Pointer parallax is for fine-pointer desktop devices.");

    await page.goto("/haseebali1977/login");
    const branding = page.locator(".admin-login-branding");
    const bounds = await branding.boundingBox();
    if (!bounds) throw new Error("The branding panel has no visible bounds.");
    await page.mouse.move(bounds.x + bounds.width * 0.8, bounds.y + bounds.height * 0.3);

    await expect
      .poll(() =>
        branding.evaluate((element) => element.style.getPropertyValue("--login-parallax-x")),
      )
      .toMatch(/^-?(?:[1-9]\d*(?:\.\d+)?|0\.\d*[1-9]\d*)%$/);
  });

  test("keeps the portrait anchored while allowing gentle float and background parallax", async ({ page, isMobile }) => {
    test.skip(isMobile, "Pointer interactions are for fine-pointer desktop devices.");

    await page.goto("/haseebali1977/login");
    const portraitWrap = page.locator(".admin-login-portrait-wrap");
    const portraitFrame = page.locator(".admin-login-portrait-frame");
    const brandContent = page.locator(".admin-login-brand-content");
    const portraitBounds = await portraitFrame.boundingBox();
    if (!portraitBounds) throw new Error("The portrait frame has no visible bounds.");

    await expect(portraitWrap).toHaveCSS("animation-name", "admin-login-portrait-float");
    await page.mouse.move(
      portraitBounds.x + portraitBounds.width / 2,
      portraitBounds.y + portraitBounds.height / 2,
    );
    await expect(portraitFrame).toHaveCSS("transform", "none");

    const branding = page.locator(".admin-login-branding");
    const brandingBounds = await branding.boundingBox();
    if (!brandingBounds) throw new Error("The branding panel has no visible bounds.");
    await page.mouse.move(
      brandingBounds.x + brandingBounds.width * 0.8,
      brandingBounds.y + brandingBounds.height * 0.3,
    );
    await expect(brandContent).toHaveCSS("transform", "none");
  });

  test("shows and hides the password without clearing it", async ({ page }) => {
    await page.goto("/haseebali1977/login");
    const password = page.getByLabel(/Password/);
    await password.fill("correct horse battery staple");
    await expect(password).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(password).toHaveAttribute("type", "text");
    await expect(password).toHaveValue("correct horse battery staple");
    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(password).toHaveAttribute("type", "password");
  });

  test("fits a 360px mobile viewport without horizontal scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto("/haseebali1977/login");
    await expect(page.getByRole("heading", { name: "Welcome back", level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });

  test("shows inline errors, keeps input and moves focus to the first invalid field (FR-032 pattern)", async ({
    page,
  }) => {
    await page.goto("/haseebali1977/login");
    await page.getByLabel(/Password/).fill("something");
    await page.getByRole("button", { name: "Sign In" }).click();
    const email = page.getByLabel(/Email/);
    await expect(email).toBeFocused();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Enter your email address.")).toBeVisible();
    await expect(page.getByLabel(/Password/)).toHaveValue("something");
  });

  test("works by keyboard alone and shows the forbidden message", async ({ page }) => {
    await page.goto("/haseebali1977/login?error=forbidden");
    await expect(page.locator("main").getByRole("alert")).toHaveText("This account does not have access.");
    await page.keyboard.press("Tab");
    await expect(page.getByLabel(/Email/)).toBeFocused();
  });

  test("login page still renders when next points off-site (the redirect itself is covered by safeNext tests)", async ({
    page,
  }) => {
    await page.goto("/haseebali1977/login?next=https%3A%2F%2Fevil.example");
    await expect(page.getByRole("heading", { name: "Welcome back", level: 1 })).toBeVisible();
  });
});

test("changing and deleting admin data needs a signed-in owner (SEC-02)", async ({ request }) => {
  const id = "00000000-0000-4000-8000-000000000000";
  const attempts = [
    request.put("/api/v1/admin/projects/featured", { data: { ids: [] } }),
    request.post("/api/v1/admin/preview", { data: { markdown: "text" } }),
    request.delete(`/api/v1/admin/projects/${id}`, { data: { confirmTitle: "x" } }),
    request.delete(`/api/v1/admin/messages/${id}`),
    request.delete("/api/v1/admin/account/avatar"),
    request.post("/api/v1/admin/account/password", { data: {} }),
  ];
  for (const response of await Promise.all(attempts)) expect(response.status()).toBe(401);
});
