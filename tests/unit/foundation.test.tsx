import { existsSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "@/components/brand/Logo";
import { CountUp, ProgressRing } from "@/components/ui/Indicators";
import { ErrorState } from "@/components/ui/States";
import { OrgMark, TechMark } from "@/components/ui/TechLogo";
import { techSources } from "@/lib/tech-icons";

describe("technology and organisation marks (Addendum 03 section 5)", () => {
  it("never draws initials, even for a name nobody has listed", () => {
    for (const name of ["Something New", "AES", "SQL", "YOLO11s"]) {
      const { container, unmount } = render(<TechMark name={name} />);
      expect(container.textContent).toBe("");
      expect(container.querySelector("svg")).not.toBeNull();
      unmount();
    }
    for (const kind of ["company", "university", "certificate"] as const) {
      const { container, unmount } = render(<OrgMark kind={kind} />);
      expect(container.textContent).toBe("");
      unmount();
    }
  });

  it("has a copied file for every colour logo it names", () => {
    for (const source of Object.values(techSources)) {
      if ("devicon" in source) expect(existsSync(`public/tech/${source.devicon}.svg`), source.devicon).toBe(true);
    }
  });
});

describe("foundation components", () => {
  it("names the logo and keeps the draw-in optional", () => {
    render(<Logo draw />);
    expect(screen.getByRole("img", { name: "Haseeb Raza" })).toBeTruthy();
  });

  it("gives screen readers the real number and the ring a spoken value", () => {
    render(
      <>
        <CountUp value={20} label="published projects" />
        <ProgressRing value={3} total={4} label="Reviewed" />
      </>,
    );
    expect(screen.getByText("20 published projects")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Reviewed: 3 of 4" })).toBeTruthy();
  });

  it("announces an error", () => {
    render(<ErrorState title="Could not load">Try again.</ErrorState>);
    expect(screen.getByRole("alert").textContent).toContain("Could not load");
  });
});
