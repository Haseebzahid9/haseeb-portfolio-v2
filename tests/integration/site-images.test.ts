// @vitest-environment node
import sharp from "sharp";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { demoVideoSchema, siteImageSchema } from "@/lib/schemas/admin";
import type { Database } from "@/server/db/client";
import { runSeed } from "@/server/db/seed";
import { certifications, experience, projectMedia, projects } from "@/server/db/schema";
import { addDemoVideo, requestUpload, sniffVideo } from "@/server/services/media";
import { listCertifications, listExperience, readSettings } from "@/server/services/public-content";
import { removeImage, setImage } from "@/server/services/site-images";
import { createTestDb } from "../helpers/db";

/** An in-memory stand-in for storage, so no file leaves the machine. */
const files = vi.hoisted(() => new Map<string, Buffer>());
vi.mock("@/server/storage", () => ({
  BUCKETS: { media: "media", staging: "media-staging", resumes: "resumes", site: "site" },
  getStorage: () => ({
    from: (bucket: string) => ({
      download: async (path: string) => {
        const file = files.get(`${bucket}/${path}`);
        return file ? { data: new Blob([new Uint8Array(file)]), error: null } : { data: null, error: new Error("missing") };
      },
      upload: async (path: string, bytes: Buffer) => {
        files.set(`${bucket}/${path}`, bytes);
        return { error: null };
      },
      remove: async (paths: string[]) => paths.forEach((path) => files.delete(`${bucket}/${path}`)),
      createSignedUploadUrl: async () => ({ data: { token: "t" }, error: null }),
    }),
  }),
}));

let db: Database;
let close: () => Promise<void>;
let count = 0;

function stage(bytes: Buffer) {
  const path = `uploads/00000000-0000-4000-8000-${String(++count).padStart(12, "0")}`;
  files.set(`media-staging/${path}`, bytes);
  return path;
}
const picture = (alpha: boolean) =>
  sharp({ create: { width: 400, height: 200, channels: alpha ? 4 : 3, background: alpha ? { r: 0, g: 0, b: 0, alpha: 0.5 } : "#fff" } })
    .png()
    .toBuffer();
const stored = () => [...files.keys()].filter((key) => key.startsWith("site/"));

beforeAll(async () => {
  const test = await createTestDb();
  db = test.db as unknown as Database;
  close = () => test.pg.close();
  await runSeed(db);
});
afterAll(async () => close());

describe("site images", () => {
  it("stores a logo, replaces the old file and removes it again", async () => {
    const [{ id }] = await db.select({ id: experience.id }).from(experience).limit(1);
    const first = await setImage(db, { target: "experience-logo", id, stagingPath: stage(await picture(true)) });
    expect(first.updatedAt).toBeTruthy();
    const second = await setImage(db, { target: "experience-logo", id, stagingPath: stage(await picture(true)) });
    expect(stored()).toEqual([`site/${second.base}.webp`]);
    expect((await listExperience(db)).find((e) => e.id === id)?.logoBase).toBe(second.base);
    await removeImage(db, "experience-logo", id);
    expect(stored()).toEqual([]);
  });

  it("refuses a logo without transparency and a file that is not an image", async () => {
    const [{ id }] = await db.select({ id: experience.id }).from(experience).limit(1);
    await expect(setImage(db, { target: "experience-logo", id, stagingPath: stage(await picture(false)) })).rejects.toThrow();
    await expect(setImage(db, { target: "portrait", stagingPath: stage(Buffer.from("not an image")) })).rejects.toThrow();
  });

  it("needs a description for a certificate image and publishes it", async () => {
    const [{ id }] = await db.select({ id: certifications.id }).from(certifications).limit(1);
    const input = { target: "certificate-image" as const, id, stagingPath: stage(await picture(false)) };
    expect(siteImageSchema.safeParse(input).success).toBe(false);
    await setImage(db, { ...input, alt: "The certificate" });
    const found = (await listCertifications(db)).find((c) => c.id === id);
    expect(found?.image).toMatchObject({ width: 400, height: 200, alt: "The certificate" });
  });

  it("saves the portrait as a square and falls back when removed", async () => {
    const { base } = await setImage(db, { target: "portrait", stagingPath: stage(await picture(false)) });
    expect((await readSettings(db)).portrait?.base).toBe(base);
    const meta = await sharp(files.get(`site/${base}.webp`)!).metadata();
    expect(meta.width).toBe(meta.height);
    await removeImage(db, "portrait");
    expect((await readSettings(db)).portrait).toBeUndefined();
  });
});

describe("demo video", () => {
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypisom"), Buffer.alloc(32)]);

  it("tells videos from other files", () => {
    expect(sniffVideo(mp4)).toBe("mp4");
    expect(sniffVideo(Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0]))).toBe("webm");
    expect(sniffVideo(Buffer.concat([Buffer.alloc(4), Buffer.from("ftypavif")]))).toBeNull();
    expect(sniffVideo(Buffer.from("<html>"))).toBeNull();
  });

  it("keeps one video per project and checks type and size before upload", async () => {
    const [{ id }] = await db.select({ id: projects.id }).from(projects).limit(1);
    const input = { width: 1280, height: 720, alt: "A walk through the app" };
    expect(demoVideoSchema.safeParse({ ...input, alt: "", stagingPath: stage(mp4) }).success).toBe(false);
    await addDemoVideo(db, id, { ...input, stagingPath: stage(mp4) });
    await addDemoVideo(db, id, { ...input, stagingPath: stage(mp4) });
    const videos = (await db.select().from(projectMedia)).filter((m) => m.kind === "demo_video");
    expect(videos).toHaveLength(1);
    expect([...files.keys()].filter((key) => key.endsWith("video.mp4"))).toEqual([`media/${videos[0].storageBase}`]);
    await expect(addDemoVideo(db, id, { ...input, stagingPath: stage(Buffer.from("nope")) })).rejects.toThrow();
    await expect(requestUpload({ purpose: "demo-video", contentType: "video/avi", byteSize: 10 })).rejects.toThrow();
    await expect(requestUpload({ purpose: "demo-video", contentType: "video/mp4", byteSize: 60 * 1024 * 1024 })).rejects.toThrow();
  });
});
