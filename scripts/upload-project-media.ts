/**
 * Fills project media from content/assets/projects and draws labelled illustration banners for projects that have
 * no screenshot (Addendum 03 section 6.2). Illustrations are built from verified facts only, carry the word
 * "Illustration" in the picture and say so in their alt text. They show no numbers and no invented screens.
 *
 *   node --conditions=react-server --env-file-if-exists=.env.local --import tsx scripts/upload-project-media.ts
 *
 * Safe to run again: a project that already has a cover is left alone, except the Recruitment Management System,
 * whose old captures are replaced once.
 */
import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { and, eq } from "drizzle-orm";
import sharp from "sharp";
import { demoVideoSchema, mediaCreateSchema } from "@/lib/schemas/admin";
import { getDb } from "@/server/db/client";
import { projectMedia, projects } from "@/server/db/schema";
import { addDemoVideo, addMedia, deleteMedia } from "@/server/services/media";
import { setFeaturedProjects, setPublication } from "@/server/services/projects";
import { BUCKETS, getStorage } from "@/server/storage";

const ASSETS = "content/assets/projects";
const ATS = "recruitment-management-system";

/** Rows of boxes joined left to right: the parts of each project, as its sources name them. */
const illustrations: Record<string, string[][]> = {
  "eyeon-cctv-threat-detection": [["IP CCTV streams"], ["YOLO11s objects", "MMAction2 fights", "BoT-SORT, ByteTrack"], ["FastAPI, SQLite"], ["React dashboard"]],
  "secure-document-management-system": [["Sign in", "TOTP 2FA"], ["Flask app", "Role-based access"], ["AES-256-GCM", "X25519, Ed25519"], ["Share and revoke"]],
  "used-car-price-prediction": [["PakWheels listings"], ["Cleaning", "Features", "TF-IDF"], ["Regression models", "Cross-validation"], ["Price estimate"]],
  "ai-github-project-reviewer": [["Repository URL"], ["GitHub API", "Static analysis"], ["Google Gemini"], ["Score, history, PDF"]],
  "movie-recommendation-system": [["Preferences"], ["CSP filtering", "BFS, DFS, A*"], ["K-Means", "Neural network"], ["Streamlit results"]],
  "banking-management-system": [["Web pages"], ["Deposits", "Withdrawals", "Loans"], ["Stored procedures", "Triggers"], ["MySQL tables"]],
  "rag-document-assistant": [["PDF, TXT, Markdown"], ["Chunks", "Embeddings"], ["FAISS index"], ["Gemini answer with sources"]],
  "tic-tac-toe-ai": [["Board state"], ["Minimax", "Alpha-beta pruning"], ["Best move"]],
  "ai-chatbot-custom-personality": [["Your message"], ["Python", "Custom personality"], ["Reply"]],
  "networking-toolkit": [["Client"], ["Sockets"], ["Server"]],
  "ping-pong-in-assembly": [["Keyboard"], ["8086 assembly", "Collision checks"], ["VGA text screen"]],
  "dsa-social-media-platform": [["Console menu"], ["Hash table", "Graph", "AVL tree"], ["Friends, posts, messages"]],
  "phantomtrace-ar": [["Webcam"], ["MediaPipe Hands"], ["Gestures"], ["Canvas drawing"]],
};

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** 1920 x 1200 banner in the site's navy palette. */
function banner(title: string, columns: string[][]) {
  const W = 1920;
  const H = 1200;
  const gap = 70;
  const colW = (W - 240 - gap * (columns.length - 1)) / columns.length;
  const boxH = 120;
  const midY = 690;
  const parts: string[] = [];
  columns.forEach((column, i) => {
    const x = 120 + i * (colW + gap);
    const top = midY - (column.length * boxH + (column.length - 1) * 28) / 2;
    column.forEach((label, j) => {
      const y = top + j * (boxH + 28);
      const size = Math.min(34, Math.floor((colW - 40) / (label.length * 0.54)));
      parts.push(
        `<rect x="${x}" y="${y}" width="${colW}" height="${boxH}" rx="16" fill="#F6F9FC"/>`,
        `<text x="${x + colW / 2}" y="${y + boxH / 2 + size / 3}" font-size="${size}" text-anchor="middle" fill="#1B2B4B" font-weight="600">${escape(label)}</text>`,
      );
    });
    if (i < columns.length - 1) {
      const x1 = x + colW + 10;
      const x2 = x + colW + gap - 10;
      parts.push(
        `<path d="M${x1} ${midY} H${x2}" stroke="#6CC3DB" stroke-width="5"/>`,
        `<circle cx="${x2}" cy="${midY}" r="9" fill="#6CC3DB"/>`,
      );
    }
  });
  const titleSize = Math.min(76, Math.floor((W - 240) / (title.length * 0.56)));
  return sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" font-family="Segoe UI, Arial, sans-serif">
        <rect width="${W}" height="${H}" fill="#1B2B4B"/>
        <text x="120" y="210" font-size="${titleSize}" font-weight="700" fill="#E9EFF7">${escape(title)}</text>
        <rect x="120" y="250" width="120" height="8" rx="4" fill="#6CC3DB"/>
        ${parts.join("")}
        <text x="120" y="1120" font-size="30" fill="#B9C7DC">Illustration of how the parts connect. Not a screenshot.</text>
      </svg>`,
    ),
  )
    .png()
    .toBuffer();
}

async function stage(bytes: Buffer, contentType: string) {
  const stagingPath = `uploads/${randomUUID()}`;
  const { error } = await getStorage().from(BUCKETS.staging).upload(stagingPath, bytes, { contentType });
  if (error) throw new Error(`Staging upload failed: ${error.message}`);
  return stagingPath;
}

async function image(projectId: string, bytes: Buffer, kind: "cover" | "fullpage_screenshot", alt: string, caption?: string) {
  const stagingPath = await stage(bytes, "image/png");
  await addMedia(getDb(), projectId, mediaCreateSchema.parse({ stagingPath, kind, alt, isDecorative: false, caption }));
}

const file = (folder: string, name: string) => readFile(path.join(ASSETS, folder, name));

/** Real captures: [file, alt, caption]. The first entry is the cover. */
const captures: Record<string, { folder: string; shots: [string, string, string][]; video?: [string, string] }> = {
  [ATS]: {
    folder: "job-portal-ats",
    shots: [
      ["jobs-search.png", "Job search results in the recruitment system", "Find jobs, sample data"],
      ["cover-find-jobs.png", "Job search form of the recruitment system", "Search form"],
      ["dashboard.png", "Admin dashboard of the recruitment system", "Admin dashboard, sample data"],
      ["manage-jobs.png", "Table of job postings with branch, seats and status", "Manage jobs, sample data"],
      ["post-job.png", "Form for posting a new job", "Post a job"],
      ["job-detail.png", "A job description page", "Job details, sample data"],
      ["admin-branches.png", "List of four branches with their managers", "Branches, sample data"],
    ],
    video: ["demo-job-search.webm", "Searching for a job and opening it, local demo with sample data"],
  },
  "nexappra-software-house-website": {
    folder: "nexappra-software-house-website",
    shots: [
      ["cover-1440.png", "Home page of the NexAppra Software House website", "Home page"],
      ["fullpage-1440.png", "The whole NexAppra home page from top to bottom", "Full page"],
    ],
    video: ["demo-scroll.webm", "Scrolling through the NexAppra website"],
  },
  "cpu-scheduling-simulator": {
    folder: "cpu-scheduling-simulator",
    shots: [
      ["cover-1440.png", "CPU Scheduling Simulator with its process table", "Simulator"],
      ["results-gantt.png", "Per-process metrics after a simulation run", "Metrics"],
      ["comparison.png", "Comparison of the four scheduling algorithms", "Comparison"],
    ],
    video: ["demo-simulation.webm", "Running a simulation with random processes"],
  },
};

const videosOnly: Record<string, [string, string, string]> = {
  "shopease-ecommerce": ["shopease-ecommerce", "demo-walkthrough.webm", "Walkthrough of the ShopEase store and inventory pages"],
  "student-activity-portal-2026": ["student-activity-portal-2026", "demo-walkthrough.webm", "Scrolling through the student activity portal"],
};

/** The games' own screenshots from their repositories; the title bar (it can show a local path) is cut off. */
const gameShots: Record<string, [string, string, string]> = {
  "sudoku-in-cpp": ["Sudoku-in-C-", "Screenshot 2025-01-05 230842.png", "A Sudoku board in the console"],
  "dynamic-word-search": ["-Dynamic-Word-Search-A-2D-Word-Guess-Game", "Screenshot 2025-01-05 224308.png", "A letter grid in the word search game"],
};

async function video(projectId: string, folder: string, name: string, alt: string) {
  const db = getDb();
  const existing = await db
    .select({ id: projectMedia.id })
    .from(projectMedia)
    .where(and(eq(projectMedia.projectId, projectId), eq(projectMedia.kind, "demo_video")));
  const source = path.join(ASSETS, folder, name);
  if (existing.length || !existsSync(source)) return;
  const stagingPath = await stage(await readFile(source), "video/webm");
  await addDemoVideo(db, projectId, demoVideoSchema.parse({ stagingPath, width: 1440, height: 900, alt }));
}

async function main() {
  const db = getDb();
  const all = await db.select().from(projects);
  const bySlug = new Map(all.map((p) => [p.slug, p]));

  for (const [slug, set] of Object.entries(captures)) {
    const project = bySlug.get(slug);
    if (!project) continue;
    const old = await db.select().from(projectMedia).where(eq(projectMedia.projectId, project.id));
    const replaced = old.some((m) => m.alt === set.shots[0][1]);
    if (!replaced) {
      for (const row of old) await deleteMedia(db, project.id, row.id);
      for (const [index, [name, alt, caption]] of set.shots.entries()) {
        await image(project.id, await file(set.folder, name), index === 0 ? "cover" : "fullpage_screenshot", alt, caption);
      }
      console.log(`${slug}: ${set.shots.length} captures`);
    }
    if (set.video) await video(project.id, set.folder, set.video[0], set.video[1]);
  }

  for (const [slug, [folder, name, alt]] of Object.entries(videosOnly)) {
    const project = bySlug.get(slug);
    if (project) await video(project.id, folder, name, alt);
  }

  for (const [slug, [repo, name, alt]] of Object.entries(gameShots)) {
    const project = bySlug.get(slug);
    if (!project || project.coverMediaId) continue;
    const url = `https://raw.githubusercontent.com/Haseebzahid9/${repo}/HEAD/${encodeURIComponent(name)}`;
    const response = await fetch(url);
    if (!response.ok) {
      console.warn(`${slug}: screenshot not fetched (${response.status})`);
      continue;
    }
    const raw = Buffer.from(await response.arrayBuffer());
    const meta = await sharp(raw).metadata();
    const cut = await sharp(raw).extract({ left: 0, top: 42, width: meta.width!, height: meta.height! - 42 }).png().toBuffer();
    await image(project.id, cut, "cover", alt, "Screenshot from the repository");
    console.log(`${slug}: repository screenshot`);
  }

  for (const [slug, columns] of Object.entries(illustrations)) {
    const project = bySlug.get(slug);
    if (!project || project.coverMediaId) continue;
    const title = project.title.split(":")[0];
    await image(project.id, await banner(title, columns), "cover", `Illustration of how ${title} works, not a screenshot`, "Illustration");
    console.log(`${slug}: illustration`);
  }

  const nexappra = bySlug.get("nexappra-software-house-website");
  if (nexappra && nexappra.publication !== "published") await setPublication(db, nexappra.id, "published");

  // Owner order, 8 December 2026: EYEON first.
  const featured = ["eyeon-cctv-threat-detection", ATS, "nexappra-software-house-website", "cpu-scheduling-simulator"];
  await setFeaturedProjects(
    db,
    featured.map((slug) => bySlug.get(slug)!.id),
  );
  console.log("featured: " + featured.join(", "));
  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
