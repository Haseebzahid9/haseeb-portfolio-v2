import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import postgres from "postgres";
import { localSupabase } from "../supabase/local";

/**
 * E2E-03 and the public pages with content, against the local Supabase stack. The rows are throwaway test
 * fixtures in a database that global setup wipes; they are not content about the owner.
 */
const local = localSupabase();

test.beforeAll(async () => {
  const sql = postgres(local.dbUrl, { max: 1, onnotice: () => undefined });
  const [category] = await sql`
    INSERT INTO skill_categories (name, slug) VALUES ('Fixture group', 'fixture-group') RETURNING id`;
  const [alpha] = await sql`
    INSERT INTO skills (category_id, name, slug) VALUES (${category.id}, 'Alpha', 'alpha') RETURNING id`;
  const [beta] = await sql`
    INSERT INTO skills (category_id, name, slug) VALUES (${category.id}, 'Beta', 'beta') RETURNING id`;
  // An 80-character title exercises long-content resilience (UI_UX 17).
  const long = "Fixture project with a deliberately long title that keeps going to eighty chars";
  for (const [index, [slug, title, skill, publication]] of [
    ["fixture-one", long, alpha.id, "published"],
    ["fixture-two", "Fixture two", beta.id, "published"],
    ["fixture-draft", "Fixture draft", beta.id, "draft"],
  ].entries()) {
    const [project] = await sql`
      INSERT INTO projects (slug, title, publication, sort_order, published_at)
      VALUES (${slug}, ${title}, ${publication}, ${index}, now()) RETURNING id`;
    await sql`INSERT INTO project_skills (project_id, skill_id, is_primary) VALUES (${project.id}, ${skill}, true)`;
  }
  await sql.end();
});

test("work filters update the URL, persist on reload and clear (E2E-03, FR-014)", async ({ page }) => {
  await page.goto("/work");
  const main = page.getByRole("main");
  await expect(main.getByText("2 projects", { exact: true })).toBeVisible();
  await expect(main.getByText("Fixture draft")).toHaveCount(0);

  const alpha = main.getByRole("button", { name: "Alpha 1" });
  await alpha.click();
  await expect(page).toHaveURL(/\/work\?tech=alpha$/);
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

  await page.goto("/work?tech=alpha&status=shipped");
  await expect(main.getByText("No projects match these filters")).toBeVisible();
  await main.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(main.getByText("2 projects", { exact: true })).toBeVisible();
});

test("home and about render published content without overflow or serious axe violations", async ({ page }) => {
  for (const path of ["/", "/work", "/about"]) {
    await page.goto(path);
    await expect(page.getByRole("main").getByText("Fixture draft")).toHaveCount(0);
    await page.evaluate(() => document.documentElement.setAttribute("data-hero-seen", ""));
    for (const width of [320, 360, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
      expect(overflow, `${path} at ${width}px`).toBe(false);
    }
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious, `${path}: ${serious.map((v) => v.id).join(", ")}`).toEqual([]);
  }
});
