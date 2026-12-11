/**
 * Full-page screenshots for the design review loop (Task 1).
 *
 *   npm run shots -- <label>
 *
 * Options after the label:
 *   --pages /dev/concepts,/about    capture only these paths (default: the nine standard pages)
 *   --widths 390,1440               capture only these widths (default: 390, 834, 1440)
 *   --viewport                      first screen only, not the full page
 *
 * Needs a running site (npm run dev, or npm run start after a build). The address comes from SHOTS_BASE_URL and
 * defaults to http://localhost:3000. Files go to audit/shots/<label>/<page>-<width>.png.
 *
 * /admin needs a signed-in session. Set SHOTS_ADMIN_EMAIL and SHOTS_ADMIN_PASSWORD (for a test admin, never a real
 * one in shared logs) to capture it signed in. Without them the script captures whatever a signed-out visitor gets,
 * which is the login page, and says so.
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium, type Page } from "@playwright/test";

const baseUrl = (process.env.SHOTS_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const label = process.argv[2];
const option = (name: string) => {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : null;
};
const widths = (option("widths") ?? "390,834,1440").split(",").map(Number).filter((n) => n > 0);
const onlyPages = option("pages")?.split(",").filter(Boolean) ?? null;
const viewportOnly = process.argv.includes("--viewport");

if (!label || !/^[\w.-]+$/.test(label)) {
  console.error("Usage: npm run shots -- <label>   (letters, digits, dot, dash, underscore)");
  process.exit(1);
}

async function firstProjectPath(page: Page): Promise<string | null> {
  await page.goto(`${baseUrl}/projects`, { waitUntil: "load" });
  const hrefs = await page
    .locator('a[href^="/projects/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute("href") ?? ""));
  return hrefs.find((href) => /^\/projects\/[^/?#]+$/.test(href)) ?? null;
}

async function signIn(page: Page): Promise<boolean> {
  const email = process.env.SHOTS_ADMIN_EMAIL;
  const password = process.env.SHOTS_ADMIN_PASSWORD;
  if (!email || !password) return false;
  await page.goto(`${baseUrl}/admin/login`, { waitUntil: "load" });
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL((url) => !url.pathname.startsWith("/haseebali1977/login"), { timeout: 15_000 }).catch(() => undefined);
  return !new URL(page.url()).pathname.startsWith("/haseebali1977/login");
}

async function main() {
  const out = path.join("audit", "shots", label);
  await mkdir(out, { recursive: true });
  const browser = await chromium.launch();
  const written: string[] = [];
  try {
    const probe = await (await browser.newContext()).newPage();
    const projectPath = await firstProjectPath(probe);
    await probe.context().close();
    if (!projectPath) console.warn("No project link found on /projects; skipping the project page.");

    const standard: { name: string; url: string; admin?: boolean }[] = [
      { name: "home", url: "/" },
      { name: "projects", url: "/projects" },
      ...(projectPath ? [{ name: "project", url: projectPath }] : []),
      { name: "about", url: "/about" },
      { name: "resume", url: "/resume" },
      { name: "contact", url: "/contact" },
      { name: "privacy", url: "/privacy" },
      { name: "terms", url: "/terms" },
      { name: "admin", url: "/haseebali1977", admin: true },
    ];
    const pages = onlyPages
      ? onlyPages.map((raw) => {
          // Git Bash on Windows rewrites a leading slash into a drive path, so the slash is optional here.
          const url = `/${raw.replace(/^\/+/, "")}`;
          return { name: url.replace(/^\/|\/$/g, "").replace(/[^\w-]+/g, "-") || "home", url, admin: false };
        })
      : standard;

    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        reducedMotion: "reduce",
        deviceScaleFactor: 1,
      });
      const page = await context.newPage();
      const signedIn = await signIn(page);
      if (!signedIn) console.warn(`[${width}] not signed in: /admin will show the login page`);
      for (const target of pages) {
        const response = await page.goto(`${baseUrl}${target.url}`, { waitUntil: "load" }).catch((error: Error) => {
          console.warn(`[${width}] ${target.url}: ${error.message}`);
          return null;
        });
        if (!response) continue;
        // Let fonts and lazy media settle without waiting on the dev server's open socket.
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(800);
        const suffix = target.admin && !signedIn ? "-signed-out" : "";
        const file = path.join(out, `${target.name}${suffix}-${width}.png`);
        await page.screenshot({ path: file, fullPage: !viewportOnly });
        written.push(`${response.status()} ${file}`);
      }
      await context.close();
    }
  } finally {
    await browser.close();
  }
  console.log(written.join("\n"));
  console.log(`\n${written.length} screenshots in ${out}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
