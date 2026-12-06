// @vitest-environment node
import { describe, expect, it } from "vitest";
import { mediaCreateSchema, mediaPatchSchema, resumeCreateSchema } from "@/lib/schemas/admin";
import { sniff } from "@/server/services/media";

const bytes = (...v: number[]) => Uint8Array.from([...v, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);

describe("file signatures (FR-064)", () => {
  it("accepts the four image types and PDF by their first bytes", () => {
    expect(sniff(bytes(0xff, 0xd8, 0xff))).toBe("jpeg");
    expect(sniff(bytes(0x89, 0x50, 0x4e, 0x47))).toBe("png");
    expect(sniff(Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50]))).toBe("webp");
    expect(sniff(Uint8Array.from([0, 0, 0, 0x1c, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66]))).toBe("avif");
    expect(sniff(bytes(0x25, 0x50, 0x44, 0x46, 0x2d))).toBe("pdf");
  });

  it("rejects SVG, HTML and text", () => {
    expect(sniff(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'/>"))).toBeNull();
    expect(sniff(new TextEncoder().encode("<html><script>"))).toBeNull();
    expect(sniff(new TextEncoder().encode("not a pdf"))).toBeNull();
  });
});

describe("upload schemas (FR-065, FR-090)", () => {
  const path = "uploads/123e4567-e89b-42d3-a456-426614174000";
  it("requires alt text unless the image is decorative", () => {
    expect(mediaCreateSchema.safeParse({ stagingPath: path, kind: "gallery", alt: "" }).success).toBe(false);
    expect(mediaCreateSchema.safeParse({ stagingPath: path, kind: "gallery", alt: "A diagram" }).success).toBe(true);
    expect(mediaCreateSchema.safeParse({ stagingPath: path, kind: "gallery", isDecorative: true }).success).toBe(true);
  });

  it("only accepts staging paths of the expected shape", () => {
    expect(mediaCreateSchema.safeParse({ stagingPath: "../resumes/x", kind: "gallery", alt: "x" }).success).toBe(false);
    expect(resumeCreateSchema.safeParse({ stagingPath: "resumes/x.pdf", label: "x" }).success).toBe(false);
  });

  it("limits annotations to six, inside the image", () => {
    const note = { n: 1, x: 0.5, y: 0.5, note: "x" };
    expect(mediaPatchSchema.safeParse({ annotations: Array(7).fill(note) }).success).toBe(false);
    expect(mediaPatchSchema.safeParse({ annotations: [{ ...note, x: 1.2 }] }).success).toBe(false);
    expect(mediaPatchSchema.safeParse({ annotations: [note] }).success).toBe(true);
  });
});
