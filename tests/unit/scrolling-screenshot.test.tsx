import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ScrollingScreenshot } from "@/components/public/ScrollingScreenshot";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
});

describe("scrolling screenshot (Addendum 03 section 6.4)", () => {
  it("shows the address, names the region and offers a pause button", () => {
    render(
      <ScrollingScreenshot label="Sample, home" address="example.com">
        <p>shot</p>
      </ScrollingScreenshot>,
    );
    expect(screen.getByText("example.com")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Screenshot of Sample, home" })).toBeTruthy();
    const pause = screen.getByRole("button", { name: "Pause scrolling" });
    expect(pause.getAttribute("aria-pressed")).toBe("false");
    fireEvent.click(pause);
    expect(pause.getAttribute("aria-pressed")).toBe("true");
  });
});
