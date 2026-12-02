import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** Public pages without a database: every unconfirmed fact is a visible [TBD]. */
const pages = [
  { path: "/", status: 200 },
  { path: "/work", status: 200 },
  { path: "/about", status: 200 },
  { path: "/contact", status: 200 },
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

test("the first 360x740 viewport has name, statement, status and both actions (FR-002)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const main = page.getByRole("main");
  for (const locator of [
    page.getByRole("banner").getByRole("link", { name: "Haseeb Raza" }),
    page.locator("h1"),
    main.getByRole("link", { name: "View work" }),
    main.getByRole("link", { name: "Contact", exact: true }),
    main.getByText("Studying", { exact: true }),
    main.getByText("Availability", { exact: true }),
  ]) {
    await expect(locator.first()).toBeInViewport({ ratio: 1 });
  }
});

test("home sections follow the specified order (UI_UX 8)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("main").locator("h2")).toHaveText(["Selected work", "About", "Experience", "Contact"]);
});

test("unconfirmed facts are visibly marked", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("[TBD] Role statement");
  await expect(page.getByRole("main").getByText("[TBD] Public email address")).toBeVisible();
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
