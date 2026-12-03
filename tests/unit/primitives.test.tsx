import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "@/components/public/Button";
import { DiagramPlate } from "@/components/public/DiagramPlate";
import { Field, TextareaField } from "@/components/public/Field";
import { SpecBlock } from "@/components/public/SpecBlock";
import { StatusMarker } from "@/components/public/StatusMarker";
import { TextLink } from "@/components/public/TextLink";

describe("Button", () => {
  it("is a button with its label as the accessible name", () => {
    render(<Button>Send message</Button>);
    expect(screen.getByRole("button", { name: "Send message" })).toBeInTheDocument();
  });

  it("keeps the label while loading, and is disabled and busy", () => {
    render(<Button loading>Sending…</Button>);
    const button = screen.getByRole("button", { name: "Sending…" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
  });

  it("renders a link when given an href", () => {
    render(<Button href="/contact">Contact</Button>);
    expect(screen.getByRole("link", { name: "Contact" })).toHaveAttribute("href", "/contact");
  });

  it("calls onClick", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("TextLink", () => {
  it("adds a new-tab suffix to the accessible name for external links", () => {
    render(
      <TextLink href="https://example.com" external>
        Repository
      </TextLink>,
    );
    const link = screen.getByRole("link", { name: "Repository (opens in new tab)" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("does not open internal links in a new tab", () => {
    render(<TextLink href="/projects">Work</TextLink>);
    expect(screen.getByRole("link", { name: "Work" })).not.toHaveAttribute("target");
  });
});

describe("Field", () => {
  it("labels the input, marks required in words, and links hint and error", () => {
    render(<Field label="Email" required hint="We reply by email." error="Enter a valid email address." />);
    const input = screen.getByRole("textbox", { name: /Email/ });
    expect(screen.getByText("(required)")).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
    const described = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(described).toHaveLength(2);
    expect(document.getElementById(described[1])).toHaveTextContent("Enter a valid email address.");
  });

  it("has no aria-invalid without an error", () => {
    render(<Field label="Name" />);
    expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAttribute("aria-invalid");
  });

  it("renders a labelled textarea", () => {
    render(<TextareaField label="Message" />);
    expect(screen.getByRole("textbox", { name: "Message" }).tagName).toBe("TEXTAREA");
  });
});

describe("StatusMarker", () => {
  it.each([
    ["shipped", "Shipped"],
    ["in_progress", "In progress"],
    ["prototype", "Prototype"],
    ["coursework", "Coursework"],
    ["archived", "Archived"],
  ] as const)("shows the word for %s, so colour is never the only signal", (status, word) => {
    render(<StatusMarker status={status} />);
    expect(screen.getByText(word)).toBeInTheDocument();
  });
});

describe("SpecBlock", () => {
  it("renders terms and values as a definition list", () => {
    render(<SpecBlock items={[{ term: "Role", value: "Solo developer" }]} />);
    expect(screen.getByText("Role").tagName).toBe("DT");
    expect(screen.getByText("Solo developer").tagName).toBe("DD");
  });
});

describe("DiagramPlate", () => {
  it("lists every annotation note below the image as an ordered list", () => {
    render(
      <DiagramPlate annotations={[{ n: 1, x: 0.2, y: 0.3, note: "Why SQLite" }]}>
        <div role="img" aria-label="Request flow" />
      </DiagramPlate>,
    );
    expect(screen.getByRole("list")).toHaveTextContent("Why SQLite");
  });
});
