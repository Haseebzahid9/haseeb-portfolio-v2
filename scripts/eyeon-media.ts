import { readFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { eq } from "drizzle-orm";
import { getDb } from "@/server/db/client";
import { projectMedia, projects } from "@/server/db/schema";
import { addDemoVideo, addMedia, deleteMedia } from "@/server/services/media";
import { BUCKETS, getStorage } from "@/server/storage";

// Puts the EYEON dashboard screenshots (content/media/eyeon, taken from the team's work report, demo mode with sample
// data) on the EYEON project, with a short demo video made from them. Replaces whatever media the project had.
//   node --env-file-if-exists=.env.local --conditions=react-server --import tsx scripts/eyeon-media.ts
const dir = resolve("content/media/eyeon");
const SLUG = "eyeon-cctv-threat-detection";

// [file, caption, in the video]. The first is the cover; the order is the order of the pager.
const shots: [string, string, boolean][] = [
  ["p10", "Dashboard", true],
  ["p11", "Live monitoring", true],
  ["p13", "Incident details", true],
  ["p12", "Open incidents", true],
  ["p14", "Incident history", false],
  ["p15", "Threat analytics", true],
  ["p16", "Reports", false],
  ["p17", "Notifications", false],
  ["p18", "Dark theme", true],
  ["p19", "Authorized personnel", true],
  ["p20", "Face enrollment", true],
  ["p21", "Cameras and zones", false],
  ["p22", "System status", true],
  ["p23", "User accounts", false],
  ["p24", "Audit log", false],
  ["p08", "Landing page", true],
  ["p09", "Sign in", false],
];

const SECONDS = 2.6;

/** A slideshow of the screenshots with a slow push-in and a caption, recorded by the browser itself. */
async function record(): Promise<string> {
  // The landing page opens the video; the rest follows the pager order.
  const slides = [...shots.filter(([, , v]) => v)].sort((a) => (a[0] === "p08" ? -1 : 0));
  const data = slides.map(([file, caption]) => ({ caption, src: `data:image/png;base64,${readFileSync(join(dir, `${file}.png`)).toString("base64")}` }));
  const out = join(dir, "video");
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1200, height: 750 }, recordVideo: { dir: out, size: { width: 1200, height: 750 } } });
  const page = await context.newPage();
  await page.setContent(`<style>
    html,body{margin:0;height:100%;background:#2f211a;overflow:hidden;font:600 20px system-ui,sans-serif}
    img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s ease,transform ${SECONDS + 0.5}s linear}
    img.on{opacity:1;transform:scale(1.035)}
    p{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;bottom:24px;margin:0;padding:10px 18px;border-radius:999px;background:#2f211a;color:#fff}
  </style>${data.map((d) => `<img src="${d.src}" alt="">`).join("")}<p></p>`);
  await page.evaluate(async () => Promise.all([...document.images].map((i) => i.decode())));
  for (let i = 0; i < data.length; i++) {
    await page.evaluate(
      ({ i, caption }) => {
        document.images[i].classList.add("on");
        if (i) document.images[i - 1].style.opacity = "0";
        document.querySelector("p")!.textContent = `${caption} (sample data)`;
      },
      { i, caption: data[i].caption },
    );
    await page.waitForTimeout(SECONDS * 1000);
  }
  const video = page.video()!;
  await context.close();
  await browser.close();
  const path = join(dir, "demo.webm");
  const { renameSync, rmSync } = await import("node:fs");
  renameSync(await video.path(), path);
  rmSync(out, { recursive: true, force: true });
  console.log(`video: ${pathToFileURL(path).pathname}`);
  return path;
}

async function stage(name: string, bytes: Buffer, contentType: string) {
  const stagingPath = `eyeon/${name}`;
  const { error } = await getStorage().from(BUCKETS.staging).upload(stagingPath, bytes, { contentType, upsert: true });
  if (error) throw new Error(error.message);
  return stagingPath;
}

async function main() {
  const db = getDb();
  const [project] = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, SLUG));
  if (!project) throw new Error("EYEON project not found.");
  const video = await record();

  for (const old of await db.select({ id: projectMedia.id }).from(projectMedia).where(eq(projectMedia.projectId, project.id))) {
    await deleteMedia(db, project.id, old.id);
  }
  for (const [index, [file, caption]] of shots.entries()) {
    await addMedia(db, project.id, {
      stagingPath: await stage(`${file}.png`, readFileSync(join(dir, `${file}.png`)), "image/png"),
      kind: index === 0 ? "cover" : "fullpage_screenshot",
      alt: `EYEON ${caption.toLowerCase()} screen, demo mode with sample data`,
      caption,
      isDecorative: false,
    });
    console.log(`added: ${caption}`);
  }
  await addDemoVideo(db, project.id, {
    stagingPath: await stage("demo.webm", readFileSync(video), "video/webm"),
    width: 1200,
    height: 750,
    alt: "Slideshow of the EYEON dashboard screens in demo mode with sample data",
  });
  console.log("added: demo video");
  process.exit(0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
