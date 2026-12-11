import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { AdminShell } from "@/components/admin/AdminShell";

vi.mock("next/navigation", () => ({
  usePathname: () => "/haseebali1977/projects",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

beforeAll(() => {
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

describe("admin shell (owner decision 9)", () => {
  it("marks the current page, names the unread messages and folds the sidebar", () => {
    render(
      <AdminShell unread={3} email="owner@example.com">
        <h1>Projects</h1>
      </AdminShell>,
    );
    const nav = screen.getAllByRole("navigation", { name: "Admin" })[0];
    expect(within(nav).getByRole("link", { name: "Projects" }).getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: /^Messages\s*3\s*unread$/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: "3 unread messages" }).getAttribute("href")).toBe("/haseebali1977/messages");
    expect(screen.getByRole("button", { name: "Search" })).toBeTruthy();

    const collapse = screen.getByRole("button", { name: "Collapse sidebar" });
    fireEvent.click(collapse);
    expect(collapse.getAttribute("aria-pressed")).toBe("true");
    // The names stay readable when only the icons show.
    expect(within(nav).getByRole("link", { name: "Projects" })).toBeTruthy();
    window.localStorage.clear();
  });
});
