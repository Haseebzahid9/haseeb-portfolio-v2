import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/public/ContactForm";
import { ContactInfo } from "@/components/public/ContactInfo";
import type { PublicSettings } from "@/lib/schemas/settings";

vi.mock("@/lib/analytics/client", () => ({ track: vi.fn() }));
afterEach(cleanup);

const settings = {
  contact: { sentence: "Email me or send a message.", publicEmail: "owner@example.com" },
  footer: { locationLine: "Lahore, Pakistan", showCvLink: true },
  availability: { state: "internships", detail: "junior roles" },
  social: {
    items: [
      { platform: "email", label: "Email", url: "mailto:owner@example.com", visible: true },
      { platform: "github", label: "GitHub", url: "https://github.com/owner", visible: true },
      { platform: "linkedin", label: "LinkedIn", url: "https://www.linkedin.com/in/owner/", visible: true },
      { platform: "instagram", label: "Instagram", url: "https://www.instagram.com/hidden/", visible: false },
    ],
  },
} as unknown as PublicSettings;

describe("ContactInfo", () => {
  it("shows only what the owner has entered", () => {
    render(<ContactInfo settings={settings} headingLevel="h1" />);
    expect(screen.getByRole("heading", { level: 1, name: /build something together/i })).toBeTruthy();
    expect(screen.getByRole("link", { name: "owner@example.com" })).toHaveAttribute("href", "mailto:owner@example.com");
    expect(screen.getByText("Lahore, Pakistan")).toBeTruthy();
    expect(screen.getByText("Open to internships, junior roles")).toBeTruthy();
    // No reply time was entered, so none is promised.
    expect(screen.queryByText(/replies within/i)).toBeNull();
  });

  it("makes each profile a labelled link that opens safely, and skips hidden ones", () => {
    render(<ContactInfo settings={settings} headingLevel="h2" />);
    const github = screen.getByRole("link", { name: "GitHub profile (opens in new tab)" });
    expect(github).toHaveAttribute("href", "https://github.com/owner");
    expect(github).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByRole("link", { name: "LinkedIn profile (opens in new tab)" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Instagram/ })).toBeNull();
    expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute("href", "/resume/download");
  });
});

describe("ContactForm", () => {
  const sent: Record<string, unknown>[] = [];
  beforeEach(() => {
    sent.length = 0;
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)));
      return new Response("{}", { status: 201 });
    });
  });

  it("asks for three fields and explains what is wrong, focusing the first", async () => {
    render(<ContactForm email="owner@example.com" />);
    expect(screen.getByRole("heading", { name: "Send a message" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByText("Enter your name (at least 2 characters).")).toBeTruthy());
    expect(screen.getByText("Enter a valid email address.")).toBeTruthy();
    expect(screen.getByText("Write at least 10 characters.")).toBeTruthy();
    expect(screen.getByLabelText(/Name/)).toHaveFocus();
    expect(sent).toHaveLength(0);
  });

  it("sends a valid message once and then thanks the visitor", async () => {
    render(<ContactForm email="owner@example.com" />);
    fireEvent.change(screen.getByLabelText(/Name/), { target: { value: "Ayesha Khan" } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ayesha@example.com" } });
    fireEvent.change(screen.getByLabelText(/Message/), { target: { value: "I would like to talk about a project." } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Thanks, message received" })).toBeTruthy());
    expect(sent).toHaveLength(1);
    expect(sent[0]).toMatchObject({ name: "Ayesha Khan", email: "ayesha@example.com", website: "" });
  });

  it("keeps the typed message and offers the email when sending fails", async () => {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: { message: "Too many messages." } }), { status: 429 }));
    render(<ContactForm email="owner@example.com" />);
    fireEvent.change(screen.getByLabelText(/Name/), { target: { value: "Ayesha Khan" } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: "ayesha@example.com" } });
    fireEvent.change(screen.getByLabelText(/Message/), { target: { value: "I would like to talk about a project." } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Too many messages."));
    expect(screen.getByRole("alert")).toHaveTextContent("owner@example.com");
    expect(screen.getByLabelText(/Message/)).toHaveValue("I would like to talk about a project.");
  });
});