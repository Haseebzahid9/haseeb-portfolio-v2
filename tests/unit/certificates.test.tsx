import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { CertificateManager } from "@/components/admin/CertificateManager";
import type { Item } from "@/components/admin/ResourceEditor";
import { CertificateList } from "@/components/public/CertificateList";
import type { Certificate } from "@/server/services/public-content";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => "/haseebali1977/certificates",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh }),
}));

beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true }));
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(cleanup);

const pub = (over: Partial<Certificate>): Certificate => ({
  id: "1",
  name: "Technical SEO Course",
  issuer: "Semrush",
  issueMonth: "2024-03",
  credentialId: null,
  credentialUrl: null,
  description: null,
  logoBase: null,
  image: null,
  ...over,
});

describe("CertificateList", () => {
  it("shows the picture of a certificate only when one was uploaded", () => {
    render(
      <CertificateList
        items={[
          pub({ id: "1", image: { base: "cert/a", width: 1280, height: 960, alt: "SEO certificate" } }),
          pub({ id: "2", name: "Webinar Hosting" }),
        ]}
      />,
    );
    expect(screen.getAllByRole("img")).toHaveLength(1);
    expect(screen.getByRole("button", { name: /view the certificate: technical seo course/i })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /webinar hosting/i })).toBeNull();
  });
});

describe("CertificateList show more", () => {
  it("opens on two certificates and reveals the rest on request", () => {
    const items = ["A", "B", "C", "D", "E"].map((n, i) => pub({ id: String(i), name: `Cert ${n}` }));
    render(<CertificateList items={items} />);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Show 3 more certificates" }));
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(5);
    fireEvent.click(screen.getByRole("button", { name: "Show fewer certificates" }));
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
  });
});

const item = (over: Partial<Item>): Item => ({
  id: "a",
  updatedAt: "2026-12-01T00:00:00Z",
  name: "SkillUP in Excel 2019",
  issuer: "EDUCBA",
  issueMonth: "2024-01",
  imageBase: null,
  isVisible: true,
  ...over,
});

describe("CertificateManager", () => {
  beforeEach(() => {
    refresh.mockClear();
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ data: { updatedAt: "x" } }), { status: 200 })));
  });

  it("lists cards with their state and offers every action", () => {
    render(<CertificateManager items={[item({}), item({ id: "b", name: "Hidden one", isVisible: false })]} />);
    expect(screen.getByText(/Hidden from the site/)).toBeTruthy();
    expect(screen.getAllByText(/no picture/i).length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Show: Hidden one" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Hide: SkillUP in Excel 2019" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Delete: SkillUP in Excel 2019" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Earlier: SkillUP in Excel 2019" })).toHaveProperty("disabled", true);
  });

  it("asks before deleting and then calls the API", async () => {
    render(<CertificateManager items={[item({})]} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete: SkillUP in Excel 2019" }));
    expect(screen.getByText("Delete this certificate?")).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect((fetch as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1].method).toBe("DELETE");
  });

  it("shows the order button only after a move", () => {
    render(<CertificateManager items={[item({}), item({ id: "b", name: "Second" })]} />);
    expect(screen.queryByRole("button", { name: "Save order" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Later: SkillUP in Excel 2019" }));
    expect(screen.getByRole("button", { name: "Save order" })).toBeTruthy();
  });
});
