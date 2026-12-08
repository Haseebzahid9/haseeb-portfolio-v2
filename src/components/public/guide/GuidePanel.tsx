"use client";

import { ThumbsDown } from "@phosphor-icons/react/dist/ssr/ThumbsDown";
import { ThumbsUp } from "@phosphor-icons/react/dist/ssr/ThumbsUp";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/public/Button";
import { Icon } from "@/components/ui/Icon";
import { track } from "@/lib/analytics/client";
import { askGuide, historyFrom, type Exchange } from "@/lib/assistant/client";
import { MAX_QUESTION, type AssistantSource } from "@/lib/schemas/assistant";

type Props = { open: boolean; questions: string[]; onClose: (restoreFocus: boolean) => void };

const isProject = (source: AssistantSource) => /^\/projects\/[^/]+$/.test(source.url);

/**
 * The guide's panel. A square box above the corner on wide screens, where the page stays usable, and a full-screen
 * modal on phones.
 */
export function GuidePanel({ open, questions, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const conversation = useRef("");
  const request = useRef<AbortController | null>(null);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [draft, setDraft] = useState("");
  const busy = exchanges.some((item) => item.status === "waiting" || item.status === "streaming");
  const last = exchanges.at(-1);

  useEffect(() => {
    const node = dialog.current;
    if (!node || !open) return;
    const phone = window.matchMedia("(max-width: 767px)").matches;
    if (phone) {
      node.showModal();
      document.documentElement.style.overflow = "hidden";
    } else node.show();
    input.current?.focus();
    return () => {
      node.close();
      if (phone) document.documentElement.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [exchanges]);

  useEffect(() => () => request.current?.abort(), []);

  const update = (key: string, change: (item: Exchange) => Partial<Exchange>) =>
    setExchanges((all) => all.map((item) => (item.key === key ? { ...item, ...change(item) } : item)));

  const ask = (text: string) => {
    const question = text.trim();
    if (!question || busy) return;
    conversation.current ||= crypto.randomUUID();
    const key = crypto.randomUUID();
    const history = historyFrom(exchanges);
    setExchanges((all) => [...all, { key, question, answer: "", sources: [], status: "waiting" }]);
    setDraft("");
    // A suggested question disappears when chosen; keep focus inside the panel.
    input.current?.focus();
    track({ name: "assistant_question" }); // the question itself is not part of the visit statistics
    request.current = new AbortController();
    void askGuide(
      { question, conversationId: conversation.current, history },
      {
        token: (part) => update(key, (item) => ({ answer: item.answer + part, status: "streaming" })),
        sources: (sources) => update(key, () => ({ sources })),
        done: (messageId) => update(key, () => ({ messageId, status: "done" })),
        error: (error) => update(key, () => ({ error, status: "error" })),
      },
      request.current.signal,
    );
  };

  const rate = (item: Exchange, value: 1 | -1) => {
    update(item.key, () => ({ feedback: value }));
    void fetch("/api/v1/assistant/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ messageId: item.messageId, conversationId: conversation.current, value }),
    }).catch(() => undefined);
  };

  const clear = () => {
    request.current?.abort();
    conversation.current = "";
    setExchanges([]);
    input.current?.focus();
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    ask(draft);
  };

  // Following a link closes the panel, so the project sheet or page is not hidden behind it.
  const follow = () => onClose(false);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="guide-title"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        onClose(true);
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose(true);
      }}
      className="guide-sheet fixed inset-0 z-50 m-0 hidden h-dvh max-h-dvh w-full max-w-full flex-col border border-control bg-paper p-0 text-ink backdrop:bg-navy/60 open:flex md:top-auto md:right-s4 md:bottom-s4 md:left-auto md:h-[min(40rem,calc(100dvh-var(--spacing-s7)))] md:w-[26rem] md:overflow-hidden md:rounded-card md:shadow-card"
    >
      <div className="flex items-center gap-s3 border-b border-rule bg-surface py-s2 pr-s2 pl-s4">
        <span aria-hidden="true" className="inline-flex">
          <Logo size={28} />
        </span>
        <h2 id="guide-title" className="flex-1 text-small font-semibold">
          Portfolio guide
        </h2>
        {exchanges.length ? (
          <Button variant="text" onClick={clear}>
            Clear chat
          </Button>
        ) : null}
        <button
          type="button"
          onClick={() => onClose(true)}
          className="inline-flex min-h-target min-w-target items-center justify-center rounded-chip text-ink-2 hover:bg-sunken hover:text-ink"
        >
          <Icon icon={X} />
          <span className="sr-only">Close the guide</span>
        </button>
      </div>
      <p className="border-b border-rule px-s4 py-s2 text-label text-ink-2">
        Automated answers that can be wrong. Questions are kept for 90 days.{" "}
        <Link href="/privacy" onClick={follow} className="text-link">
          Privacy
        </Link>
      </p>

      <div ref={log} tabIndex={0} role="region" aria-label="Conversation" className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-s4">
        {exchanges.length === 0 ? (
          <ul className="flex flex-col gap-s2">
            {questions.map((question) => (
              <li key={question}>
                <Button variant="outline" onClick={() => ask(question)} className="w-full justify-start py-s2 text-left">
                  {question}
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <ol className="flex flex-col gap-s5">
            {exchanges.map((item) => {
              const project = item.sources.find(isProject);
              return (
                <li key={item.key} className="guide-turn flex flex-col gap-s2">
                  <p className="max-w-[85%] self-end rounded-card border border-rule bg-accent-wash px-s3 py-s2 text-small break-words">
                    <span className="sr-only">You asked: </span>
                    {item.question}
                  </p>
                  {item.status === "waiting" ? (
                    <div aria-hidden="true" className="flex animate-pulse flex-col gap-s2 py-s1">
                      <span className="h-s3 w-full rounded-chip bg-sunken" />
                      <span className="h-s3 w-4/5 rounded-chip bg-sunken" />
                      <span className="h-s3 w-3/5 rounded-chip bg-sunken" />
                    </div>
                  ) : null}
                  {item.answer ? <p className="text-small break-words whitespace-pre-line">{item.answer}</p> : null}
                  {item.error ? <p className="text-small text-danger">{item.error}</p> : null}
                  {item.sources.length ? (
                    <p className="flex flex-wrap gap-x-s3 text-label text-ink-2">
                      <span>Sources:</span>
                      {item.sources.map((source) => (
                        <Link key={source.url + source.title} href={source.url} scroll={!isProject(source)} onClick={follow} className="text-link">
                          {source.title}
                        </Link>
                      ))}
                    </p>
                  ) : null}
                  {item.status === "done" || item.status === "error" ? (
                    <div className="flex flex-wrap items-center gap-s2">
                      {project ? (
                        <Button variant="outline" href={project.url} scroll={false} onClick={follow}>
                          Open project
                        </Button>
                      ) : null}
                      <Button variant="outline" href="/resume/download" download onClick={follow}>
                        Download CV
                      </Button>
                      <Button variant="outline" href="/contact" onClick={follow}>
                        Go to contact
                      </Button>
                      {item.messageId ? (
                        <span className="ml-auto inline-flex">
                          {([1, -1] as const).map((value) => (
                            <button
                              key={value}
                              type="button"
                              aria-pressed={item.feedback === value}
                              onClick={() => rate(item, value)}
                              className="inline-flex min-h-target min-w-target items-center justify-center rounded-chip text-ink-2 hover:text-ink aria-pressed:bg-accent-wash aria-pressed:text-ink"
                            >
                              <Icon icon={value === 1 ? ThumbsUp : ThumbsDown} />
                              <span className="sr-only">{value === 1 ? "This answer helped" : "This answer did not help"}</span>
                            </button>
                          ))}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </div>
      {/* Reads each finished answer once, not word by word. */}
      <p role="status" className="sr-only">
        {busy ? "Writing an answer." : (last?.error ?? last?.answer ?? "")}
      </p>

      <form onSubmit={submit} className="border-t border-rule bg-surface p-s3">
        <label htmlFor="guide-question" className="sr-only">
          Your question
        </label>
        <div className="flex items-end gap-s2">
          <textarea
            ref={input}
            id="guide-question"
            rows={2}
            maxLength={MAX_QUESTION}
            value={draft}
            placeholder="Ask about a project or skill"
            aria-describedby="guide-count"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
              event.preventDefault();
              ask(draft);
            }}
            className="min-w-0 flex-1 resize-none rounded-button border border-control bg-paper px-s3 py-s2 text-body"
          />
          <Button type="submit" disabled={!draft.trim() || busy}>
            Ask
          </Button>
        </div>
        <p id="guide-count" className="mt-s1 text-label text-ink-3">
          {draft.length} of {MAX_QUESTION} characters
        </p>
      </form>
    </dialog>
  );
}
