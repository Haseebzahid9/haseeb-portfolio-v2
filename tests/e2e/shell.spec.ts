import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("public shell", () => {
  test("skip link is the first focusable element and moves focus to main content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator("main#content")).toBeFocused();
  });

  test("home and tokens pages have no serious axe violations", async ({ page }) => {
    for (const path of ["/", "/dev/tokens"]) {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious, `${path}: ${serious.map((v) => v.id).join(", ")}`).toEqual([]);
    }
  });

  test("one h1 per page", async ({ page }) => {
    for (const path of ["/", "/dev/tokens"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toHaveCount(1);
    }
  });

  test("no horizontal page scroll at 320 and 360 px", async ({ page }) => {
    for (const width of [320, 360]) {
      await page.setViewportSize({ width, height: 740 });
      await page.goto("/dev/tokens");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `overflow at ${width}px`).toBe(false);
    }
  });
});

test.describe("mobile menu (FR-012)", () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test("opens, closes on Escape and returns focus to the Menu button", async ({ page }) => {
    await page.goto("/");
    const menuButton = page.getByRole("button", { name: "Menu" });
    await menuButton.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(menuButton).toBeFocused();
  });

  test("traps focus inside the open menu", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press("Tab");
      // Focus stays in the dialog, or briefly in the browser's own UI (body). It never reaches the page behind.
      const where = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return "browser";
        return el.closest("dialog") ? "dialog" : "page";
      });
      expect(where).not.toBe("page");
    }
  });

  test("closes when a link is activated", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Projects" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });
});

test("home first viewport shows the header on a 360x740 phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Haseeb Raza" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Menu" })).toBeVisible();
});

test.describe("header indicator and footer (FR-111, FR-120)", () => {
  test("the outline marks Home on the home page and the route on other pages", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    await expect(nav.locator("a[aria-current]")).toHaveCount(1);

    await page.goto("/about");
    await expect(nav.getByRole("link", { name: "About" })).toHaveAttribute("aria-current", "page");
    await expect(nav.locator("a[aria-current]")).toHaveCount(1);
  });

  test("the outline never moves on hover", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Main" });
    const bar = nav.locator("span[aria-hidden]").first();
    await expect(bar).toHaveCSS("opacity", "1");
    const before = await bar.evaluate((el) => (el as HTMLElement).style.transform);
    await nav.getByRole("link", { name: "Projects" }).hover();
    await page.waitForTimeout(300);
    expect(await bar.evaluate((el) => (el as HTMLElement).style.transform)).toBe(before);
  });

  test("the footer is navy and carries the legal, profile and CV links", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer).toHaveCSS("background-color", "rgb(27, 43, 75)");
    for (const name of ["Privacy", "Terms", "Don't track me", "Download CV"]) {
      await expect(footer.getByRole("link", { name })).toBeVisible();
    }
    await expect(footer.getByText(/© \d{4}/)).toBeVisible();
  });

  test("an open mobile menu closes when the window grows to tablet width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await page.setViewportSize({ width: 900, height: 800 });
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  });
});

test("opening the mobile menu does not scroll the page (FR-012)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/privacy");
  await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
  const before = await page.evaluate(() => window.scrollY);
  await page.getByRole("button", { name: "Menu" }).click();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
  await page.waitForTimeout(600);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});
