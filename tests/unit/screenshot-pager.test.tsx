import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { ScreenshotPager } from "@/components/public/ScreenshotPager";

beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
});
afterEach(cleanup);

const pages = [
  { id: "a", caption: "Home page", image: <span>first image</span> },
  { id: "b", caption: "Store page", image: <span>second image</span> },
];

describe("ScreenshotPager", () => {
  it("steps through the pages and stops at both ends", () => {
    render(<ScreenshotPager title="Shop" address="shop.test" pages={pages} />);
    const previous = screen.getByRole("button", { name: "Previous page" });
    const next = screen.getByRole("button", { name: "Next page" });
    expect(previous).toHaveProperty("disabled", true);
    expect(screen.getByRole("region", { name: "Screenshot of Shop, home page" })).toBeTruthy();
    fireEvent.click(next);
    expect(screen.getByText("second image")).toBeTruthy();
    expect(screen.queryByText("first image")).toBeNull();
    expect(screen.getByRole("button", { name: "Next page" })).toHaveProperty("disabled", true);
  });

  it("shows no paging buttons for a single page", () => {
    render(<ScreenshotPager title="Shop" address="shop.test" pages={[pages[0]]} />);
    expect(screen.queryByRole("button", { name: /page$/ })).toBeNull();
  });
});
