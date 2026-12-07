import type { AssistantSource, AssistantTurn } from "@/lib/schemas/assistant";
import { MAX_HISTORY } from "@/lib/schemas/assistant";

/** Browser side of the guide: one question, its streamed answer, and the history sent back with the next one. */

export type Exchange = {
  key: string;
  question: string;
  answer: string;
  sources: AssistantSource[];
  status: "waiting" | "streaming" | "done" | "error";
  error?: string;
  messageId?: string;
  feedback?: 1 | -1;
};

type Handlers = {
  token: (text: string) => void;
  sources: (items: AssistantSource[]) => void;
  done: (messageId: string) => void;
  error: (message: string) => void;
};

const FAILED = "The guide could not answer just now. Try again, or use the contact page.";

/** The last turns of finished exchanges, within the limits of assistantRequestSchema. */
export function historyFrom(exchanges: Exchange[]): AssistantTurn[] {
  return exchanges
    .filter((item) => item.status === "done" && item.answer)
    .flatMap((item): AssistantTurn[] => [
      { role: "user", content: item.question },
      { role: "assistant", content: item.answer.slice(0, 1500) },
    ])
    .slice(-MAX_HISTORY);
}

/** Reads the server-sent events of POST /api/v1/assistant. Exactly one of done or error is called unless aborted. */
export async function askGuide(
  body: { question: string; conversationId: string; history: AssistantTurn[] },
  handlers: Handlers,
  signal: AbortSignal,
): Promise<void> {
  let settled = false;
  try {
    const response = await fetch("/api/v1/assistant", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "text/event-stream" },
      body: JSON.stringify(body),
      signal,
    });
    if (!response.ok || !response.body) {
      const message = await response
        .json()
        .then((value: { error?: { message?: string } }) => value.error?.message)
        .catch(() => undefined);
      return handlers.error(message ?? FAILED);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { done, value } = await reader.read();
      buffer += done ? "\n\n" : decoder.decode(value, { stream: true });
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        const event = /^event: (.+)$/m.exec(block)?.[1];
        const data = /^data: (.+)$/m.exec(block)?.[1];
        if (!event || !data) continue;
        const payload = JSON.parse(data) as { text: string; items: AssistantSource[]; messageId: string; message: string };
        if (event === "token") handlers.token(payload.text);
        else if (event === "sources") handlers.sources(payload.items);
        else if (event === "done") {
          settled = true;
          handlers.done(payload.messageId);
        } else if (event === "error") {
          settled = true;
          handlers.error(payload.message);
        }
      }
      if (done) break;
    }
    if (!settled) handlers.error(FAILED);
  } catch {
    if (!signal.aborted && !settled) handlers.error(FAILED);
  }
}
