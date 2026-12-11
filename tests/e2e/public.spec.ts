import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Public pages without a database: every unconfirmed fact is a visible [TBD]. */
const pages = [
  { path: "/", status: 200 },
  { path: "/projects", status: 200 },
  { path: "/about", status: 200 },
  { path: "/contact", status: 200 },
  { path: "/privacy", status: 200 },
  { path: "/terms", status: 200 },
  { path: "/no-such-page", status: 404 },
];

for (const { path, status } of pages) {
  test(`${path} responds ${status}, has one h1 and no serious axe violations`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(status);
    await expect(page.locator("h1")).toHaveCount(1);
    await page.evaluate(() => document.documentElement.setAttribute("data-hero-seen", ""));
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, serious.map((v) => v.id).join(", ")).toEqual([]);
  });
}

test("no horizontal page scroll from 320 to 1920 px (UI_UX 17)", async ({ page }) => {
  test.slow();
  for (const { path } of pages) {
    await page.goto(path);
    for (const width of [320, 360, 390, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `${path} at ${width}px`).toBe(false);
    }
  }
});

test("old work addresses redirect permanently to projects (FR-112, E2E-13)", async ({ request }) => {
  for (const [from, to] of [
    ["/work", "/projects"],
    ["/work/some-slug", "/projects/some-slug"],
  ]) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe(to);
  }
});

test("home sections follow the order in Addendum 01", async ({ page }) => {
  await page.goto("/");
  // "Currently building" only exists when it has content, so it is left out of this check.
  await expect(page.getByRole("main").locator("h2").filter({ hasNotText: "Currently building" })).toHaveText([
    "Projects",
    "About",
    "Experience",
    "Education",
    "Technologies",
    "Certificates",
    "Let’s build something together",
  ]);
});

test("facts the owner has not supplied are left out, never shown as placeholders", async ({ page }) => {
  // Addendum 02 section 1, item 2: visitors never see placeholder text. The admin lists what is missing.
  await page.goto("/");
  await expect(page.getByText(String.fromCharCode(91) + "TBD", { exact: false })).toHaveCount(0);
});

test("the header lists the navigation, with a More menu between 768 and 1023 px (FR-111)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link")).toHaveText([
    "Home",
    "About",
    "Projects",
    "Experience",
    "Certificates",
    "Resume",
    "Contact",
  ]);

  await page.setViewportSize({ width: 800, height: 800 });
  await expect(nav.getByRole("link", { name: "Experience" })).toBeHidden();
  const more = nav.getByRole("button", { name: "More" });
  await more.click();
  await expect(nav.getByRole("link", { name: "Experience" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(nav.getByRole("link", { name: "Experience" })).toBeHidden();
  await expect(more).toBeFocused();
});

test("the hero sequence plays once per session", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hero-seen", "");
  await page.reload();
  expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("reduced motion skips the hero sequence (NFR-026)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
});

test("the hero offers the projects and the CV (Addendum 02 section 5.3)", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator("#top");
  await expect(hero.getByRole("link", { name: "See my projects" })).toHaveAttribute("href", "#projects");
  await expect(hero.getByRole("link", { name: "Download CV" })).toHaveAttribute("href", "/resume/download");
  await expect(hero.getByRole("img", { name: /^Portrait of / })).toBeVisible();
});

test("the privacy page keeps the Don't track me choice (Addendum 02 section 7)", async ({ page }) => {
  await page.goto("/privacy#do-not-track");
  const toggle = page.getByRole("button", { name: "Don't track this browser" });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.getByText("Visit statistics are off for this browser.")).toBeVisible();
});
