import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** The public pages with content, against the local Supabase stack prepared by tests/supabase/prepare-e2e.ts. */

test("project filters update the URL, persist on reload and clear (E2E-03, FR-014)", async ({ page }) => {
  await page.goto("/projects");
  const main = page.getByRole("main");
  await expect(main.getByText("6 projects", { exact: true })).toBeVisible();
  await expect(main.getByText("Fixture draft")).toHaveCount(0);

  const alpha = main.getByRole("button", { name: "Alpha 1" });
  await alpha.click();
  await expect(page).toHaveURL(/\/projects\?tech=alpha$/);
  await expect(alpha).toHaveAttribute("aria-pressed", "true");
  await expect(alpha).toBeFocused();
  await expect(main.getByText("1 project", { exact: true })).toBeVisible();
  await expect(main.getByRole("heading", { level: 2 })).toHaveCount(1);

  await page.reload();
  await expect(main.getByRole("button", { name: "Alpha 1" })).toHaveAttribute("aria-pressed", "true");
  await expect(main.getByText("1 project", { exact: true })).toBeVisible();

  await main.getByRole("button", { name: "Beta 1" }).click();
  await expect(page).toHaveURL(/\?tech=alpha,beta$/);
  await expect(main.getByText("2 projects", { exact: true })).toBeVisible();

  await page.goto("/projects?tech=alpha&status=shipped");
  await expect(main.getByText("No projects match these filters")).toBeVisible();
  await main.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await expect(main.getByText("6 projects", { exact: true })).toBeVisible();
});

test("the first 360x740 viewport has name, statement, status and both actions (FR-002)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const main = page.getByRole("main");
  for (const locator of [
    page.getByRole("banner").getByRole("link", { name: "Haseeb Raza" }),
    page.locator("h1"),
    main.getByRole("link", { name: "View projects" }),
    main.getByRole("link", { name: "Download CV" }),
    main.getByText("Open to internships", { exact: false }),
  ]) {
    await expect(locator.first()).toBeInViewport({ ratio: 1 });
  }
  await expect(page.locator("h1")).toHaveText("I build web applications from the database up.");
  await expect(main.locator("#top figcaption")).toHaveText(["Haseeb Raza, software developer", "Lahore, Pakistan (PKT)"]);
  await expect(main.locator("#top").getByText(/^\d+ projects?, \d+ internships?/)).toBeAttached();
});

test("home shows the seeded facts and the contact channels (FR-113 to FR-117)", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: /Backend Web Developer Intern, NexAppra/ })).toBeVisible();
  await expect(main.getByText("Code reviews and Agile")).toBeVisible();
  await expect(main.locator("#education").getByText("FAST-NUCES")).toBeVisible();
  await expect(main.locator("#technologies").getByRole("heading", { name: "Databases" })).toBeVisible();
  await expect(main.getByRole("heading", { name: "Technical SEO Course" })).toBeVisible();
  await expect(main.locator("#contact").getByRole("link", { name: "haseebzahid4998@gmail.com" })).toBeVisible();
});

test("the footer has name, labelled channels and the CV link on every page (FR-120, E2E-14)", async ({ page }) => {
  for (const path of ["/", "/about", "/projects", "/contact"]) {
    await page.goto(path);
    const footer = page.getByRole("contentinfo");
    await expect(footer.getByText("Haseeb Raza").first()).toBeVisible();
    await expect(footer.getByRole("link", { name: "Email" })).toHaveAttribute(
      "href",
      "mailto:haseebzahid4998@gmail.com",
    );
    for (const name of ["GitHub (opens in new tab)", "LinkedIn (opens in new tab)", "Download CV"]) {
      await expect(footer.getByRole("link", { name })).toBeVisible();
    }
  }
});

test("public pages with content have no overflow or serious axe violations", async ({ page }) => {
  test.slow();
  for (const path of ["/", "/projects", "/about", "/contact"]) {
    await page.goto(path);
    await expect(page.getByRole("main").getByText("Fixture draft")).toHaveCount(0);
    await page.evaluate(() => document.documentElement.setAttribute("data-hero-seen", ""));
    for (const width of [320, 360, 768, 1024, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `${path} at ${width}px`).toBe(false);
    }
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, `${path}: ${serious.map((v) => `${v.id} ${v.nodes[0]?.target}`).join(", ")}`).toEqual([]);
  }
});

test("a project opens as a sheet over the page, and Escape or Back closes it (Addendum 02 section 5.4)", async ({ page }) => {
  await page.goto("/");
  const trigger = page.locator("#projects ol").getByRole("link").first();
  const title = await trigger.innerText();
  const href = await trigger.getAttribute("href");
  const sheet = page.getByRole("dialog", { name: "Project" });

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(sheet.getByRole("heading", { level: 2, name: title })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
  await expect(trigger).toBeFocused();

  await trigger.click();
  await expect(sheet).toBeVisible();
  await page.goBack();
  await expect(sheet).toBeHidden();

  await page.goto(href!);
  await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();
  await expect(sheet).toHaveCount(0);
});
