/**
 * Adds real project pictures and links from content/project-screens.json (owner request, 7 Dec 2026):
 *
 *   npm run project-screens            (uses the database and storage in .env.local)
 *
 * For each project it sets the repository and live links, then takes full-page screenshots at 1440 px of each page,
 * from the live site or from the repository's own HTML (cloned into a temporary folder), and stores them through the
 * same media pipeline as an admin upload: WebP at three widths, metadata dropped. The first page also becomes the
 * cover when the project has none. Earlier screenshots of the project are replaced. Every changed project is flagged
 * needs_review. Phone numbers and email addresses in the page text are blanked first. Run with the react-server condition so the server modules load outside Next.js.
 */
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium, type Browser } from "@playwright/test";
import { and, eq } from "drizzle-orm";
import { mediaCreateSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { projectMedia, projects } from "@/server/db/schema";
import { addMedia, deleteMedia } from "@/server/services/media";
import { BUCKETS, getStorage } from "@/server/storage";

type Page = { url?: string; inApp?: string; repo?: string; file?: string; caption: string };
type Entry = { slug: string; repoUrl?: string; demoUrl?: string; pages: Page[] };

const WIDTH = 1440;
const MAX_HEIGHT = 12_000;
const OWNER = "https://github.com/Haseebzahid9";

async function capture(browser: Browser, url: string, fullPage: boolean, inApp?: string): Promise<Buffer> {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 900 }, reducedMotion: "reduce" });
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 }).catch(() => page.waitForLoadState("load"));
    await page.waitForTimeout(3000);
    if (inApp) {
      // The single-page app's router listens for popstate, so this moves it the way an in-app link would.
      await page.evaluate((route) => {
        window.history.pushState({}, "", route);
        window.dispatchEvent(new PopStateEvent("popstate"));
      }, inApp);
      await page.waitForLoadState("networkidle").catch(() => undefined);
      await page.waitForTimeout(3000);
    }
    // Lazy images and entrance animations settle once the page has been scrolled through.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(2500);
    // Phone numbers and email addresses are blanked before the picture is taken, so none is published.
    await page.evaluate(() => {
      const personal = /[\w.+-]+@[\w-]+\.[\w.]+|(?:\+?\d[\s()-]?){10,15}/g;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.nodeValue && personal.test(node.nodeValue)) node.nodeValue = node.nodeValue.replace(personal, "[hidden]");
        personal.lastIndex = 0;
      }
    });
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    return await page.screenshot({
      type: "png",
      fullPage: true,
      clip: { x: 0, y: 0, width: WIDTH, height: fullPage ? Math.min(height, MAX_HEIGHT) : 900 },
    });
  } finally {
    await page.close();
  }
}

async function store(projectId: string, png: Buffer, kind: "cover" | "fullpage_screenshot", alt: string, caption?: string) {
  const stagingPath = `uploads/${randomUUID()}`;
  const { error } = await getStorage().from(BUCKETS.staging).upload(stagingPath, png, { contentType: "image/png" });
  if (error) throw new Error(`Staging upload failed: ${error.message}`);
  await addMedia(getDb(), projectId, mediaCreateSchema.parse({ stagingPath, kind, alt, isDecorative: false, caption }));
}

async function main() {
  const config = JSON.parse(await readFile("content/project-screens.json", "utf8")) as { projects: Entry[] };
  const db = getDb();
  const work = await mkdtemp(path.join(tmpdir(), "project-screens-"));
  const browser = await chromium.launch();
  const cloned = new Map<string, string>();
  try {
    for (const entry of config.projects) {
      const [project] = await db.select().from(projects).where(eq(projects.slug, entry.slug));
      if (!project) {
        console.warn(`Skipped ${entry.slug}: no such project.`);
        continue;
      }
      for (const link of [entry.repoUrl, entry.demoUrl]) {
        if (link && !link.startsWith("https://")) throw new Error(`${entry.slug}: links must be https.`);
      }
      if (entry.repoUrl && !entry.repoUrl.startsWith(`${OWNER}/`)) throw new Error(`${entry.slug}: not the owner's repository.`);
      await db
        .update(projects)
        .set({
          repoUrl: entry.repoUrl ?? project.repoUrl,
          demoUrl: entry.demoUrl ?? project.demoUrl,
          needsReview: true,
          updatedAt: new Date(),
        })
        .where(eq(projects.id, project.id));
      if (!entry.pages.length) {
        console.log(`${entry.slug}: links set.`);
        continue;
      }

      const old = await db
        .select({ id: projectMedia.id })
        .from(projectMedia)
        .where(and(eq(projectMedia.projectId, project.id), eq(projectMedia.kind, "fullpage_screenshot")));
      for (const row of old) await deleteMedia(db, project.id, row.id);

      for (const [index, page] of entry.pages.entries()) {
        let url = page.url;
        if (page.repo && page.file) {
          if (!cloned.has(page.repo)) {
            const dir = path.join(work, page.repo);
            execFileSync("git", ["clone", "--depth", "1", `${OWNER}/${page.repo}.git`, dir], { stdio: "ignore" });
            cloned.set(page.repo, dir);
          }
          url = pathToFileURL(path.join(cloned.get(page.repo)!, page.file)).href;
        }
        if (!url) throw new Error(`${entry.slug}: a page needs a url or a repo file.`);
        const alt = `Screenshot of the ${page.caption.toLowerCase()} of ${project.title}`;
        await store(project.id, await capture(browser, url, true, page.inApp), "fullpage_screenshot", alt, page.caption);
        // A cover this script made earlier is replaced; one the owner uploaded is kept.
        const coverAlt = `${project.title}, ${page.caption.toLowerCase()}`;
        const [cover] = project.coverMediaId
          ? await db.select({ id: projectMedia.id, alt: projectMedia.alt }).from(projectMedia).where(eq(projectMedia.id, project.coverMediaId))
          : [];
        if (index === 0 && cover?.alt === coverAlt) {
          await deleteMedia(db, project.id, cover.id);
        }
        if (index === 0 && (!cover || cover.alt === coverAlt)) {
          await store(project.id, await capture(browser, url, false, page.inApp), "cover", coverAlt);
        }
        console.log(`${entry.slug}: ${page.caption} captured.`);
      }
    }
  } finally {
    await browser.close();
    await rm(work, { recursive: true, force: true });
  }
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
