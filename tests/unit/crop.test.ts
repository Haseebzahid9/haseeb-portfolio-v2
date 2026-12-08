import { describe, expect, it } from "vitest";
import { clampCrop, cropScale, FRAME, initialCrop } from "@/lib/crop";

describe("profile photo cropper", () => {
  const wide = { width: 1024, height: 512 };

  it("fills the circle with the shorter side", () => {
    expect(cropScale(wide, 1)).toBe(FRAME / 512);
  });

  it("never lets an empty edge into the circle", () => {
    // Twice as wide as the frame: it can move half a frame sideways and not at all up or down.
    expect(clampCrop(wide, { ...initialCrop, x: 999, y: 50 })).toMatchObject({ x: FRAME / 2, y: 0 });
    // Turned a quarter, the free direction turns with it.
    expect(clampCrop(wide, { ...initialCrop, rotation: 90, x: 50, y: -999 })).toMatchObject({ x: 0, y: -FRAME / 2 });
    expect(clampCrop(wide, { ...initialCrop, zoom: 0.2 }).zoom).toBe(1);
    expect(clampCrop(wide, { ...initialCrop, zoom: 9 }).zoom).toBe(4);
  });
});
