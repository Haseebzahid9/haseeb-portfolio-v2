import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { GuidePanel } from "@/components/public/guide/GuidePanel";
import { historyFrom, type Exchange } from "@/lib/assistant/client";

vi.mock("@/lib/analytics/client", () => ({ track: vi.fn() }));

const sent: { url: string; body: Record<string, unknown> }[] = [];
let reply: () => Response;
const events = (list: [string, unknown][]) =>
  new Response(list.map(([event, data]) => `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`).join(""));

beforeAll(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  // jsdom has no dialog methods.
  HTMLDialogElement.prototype.show = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
beforeEach(() => {
  sent.length = 0;
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    sent.push({ url, body: JSON.parse(String(init.body)) });
    return url.endsWith("feedback") ? new Response("{}") : reply();
  });
});
afterEach(cleanup);

describe("GuidePanel", () => {
  it("asks a suggested question, shows the answer with its project and takes feedback", async () => {
    reply = () =>
      events([
        ["token", { text: "He built " }],
        ["token", { text: "a CCTV system." }],
        ["sources", { items: [{ title: "EyeOn", url: "/projects/eyeon" }] }],
        ["done", { messageId: "m1" }],
      ]);
    render(<GuidePanel open questions={["What has he built?"]} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "What has he built?" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Your question"));
    await waitFor(() => expect(screen.getByRole("link", { name: "Open project" })).toHaveProperty("pathname", "/projects/eyeon"));
    expect(screen.getAllByText("He built a CCTV system.").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Go to contact" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Download CV" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "This answer helped" }));
    expect(sent.at(-1)?.body).toMatchObject({ messageId: "m1", value: 1, conversationId: sent[0].body.conversationId });

    fireEvent.click(screen.getByRole("button", { name: "Clear chat" }));
    expect(screen.getByRole("button", { name: "What has he built?" })).toBeTruthy();
  });

  it("shows the server's message when the guide cannot answer", async () => {
    reply = () => new Response(JSON.stringify({ error: { message: "Too many questions. Try again later." } }), { status: 429 });
    render(<GuidePanel open questions={[]} onClose={vi.fn()} />);
    const field = screen.getByLabelText("Your question");
    expect(field).toHaveProperty("maxLength", 500);
    fireEvent.change(field, { target: { value: "Hello?" } });
    fireEvent.keyDown(field, { key: "Enter" });
    await waitFor(() => expect(screen.getAllByText("Too many questions. Try again later.").length).toBeGreaterThan(0));
  });

  it("closes on Escape", () => {
    const onClose = vi.fn();
    render(<GuidePanel open questions={[]} onClose={onClose} />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(onClose).toHaveBeenCalledWith(true);
  });

  it("sends only the last six finished turns as history", () => {
    const done = (n: number): Exchange => ({ key: `${n}`, question: `q${n}`, answer: `a${n}`, sources: [], status: "done" });
    const history = historyFrom([done(1), done(2), done(3), done(4), { ...done(5), status: "error" }]);
    expect(history.map((turn) => turn.content)).toEqual(["q2", "a2", "q3", "a3", "q4", "a4"]);
  });
});
