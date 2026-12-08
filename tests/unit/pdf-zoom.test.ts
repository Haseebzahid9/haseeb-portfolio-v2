import { describe, expect, it } from "vitest";
import { clampZoom, fitZoom, stepZoom } from "@/lib/pdf-client";

describe("resume viewer zoom (owner decision 7)", () => {
  it("steps through 50 to 200 percent and stops at the ends", () => {
    expect(stepZoom(1, 1)).toBe(1.25);
    expect(stepZoom(1, -1)).toBe(0.75);
    expect(stepZoom(1.1, 1)).toBe(1.25);
    expect(stepZoom(2, 1)).toBe(2);
    expect(stepZoom(0.5, -1)).toBe(0.5);
    expect(clampZoom(5)).toBe(2);
  });

  it("fits the width, or the whole page", () => {
    const a4 = { width: 595, height: 842 };
    expect(fitZoom("width", a4, { width: 793, height: 500 })).toBeCloseTo(1, 1);
    expect(fitZoom("page", a4, { width: 793, height: 561 })).toBeCloseTo(0.5, 1);
    // A narrow phone goes below 50% so the whole width shows.
    expect(fitZoom("width", a4, { width: 286, height: 600 })).toBeCloseTo(0.36, 2);
  });
});
