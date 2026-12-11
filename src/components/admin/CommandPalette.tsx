"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { settingsSpec } from "@/lib/admin-settings-spec";
import type { SearchHit } from "@/lib/schemas/admin-tools";

const pages: SearchHit[] = [
  ...[
    ["Dashboard", "/haseebali1977"],
    ["Visitors", "/haseebali1977/visitors"],
    ["Messages", "/haseebali1977/messages"],
    ["Guide", "/haseebali1977/guide"],
    ["Activity", "/haseebali1977/activity"],
    ["Projects", "/haseebali1977/projects"],
    ["Experience", "/haseebali1977/experience"],
    ["Education", "/haseebali1977/education"],
    ["Skills", "/haseebali1977/skills"],
    ["Certificates", "/haseebali1977/certificates"],
    ["Resume", "/haseebali1977/resume"],
    ["Needs review", "/haseebali1977/review"],
    ["Settings", "/haseebali1977/settings"],
    ["Account: photo and password", "/haseebali1977/account"],
  ].map(([label, href]) => ({ kind: "Page", label, href })),
  ...Object.entries(settingsSpec).map(([key, spec]) => ({ kind: "Setting", label: spec.title, href: `/haseebali1977/settings/${key}` })),
];

const OPEN_EVENT = "admin-open-search";
export const openSearch = () => window.dispatchEvent(new Event(OPEN_EVENT));

/** Ctrl or Cmd plus K, or the search button: jump to a page or find an item by name (Addendum 02 section 8). */
export function CommandPalette() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; hits: SearchHit[] }>({ query: "", hits: [] });

  const open = () => {
    if (dialog.current?.open) return;
    setQuery("");
    dialog.current?.showModal();
    input.current?.focus();
  };

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      open();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, open);
    };
  }, []);

  const wanted = query.trim().toLowerCase();

  useEffect(() => {
    if (wanted.length < 2) return;
    const abort = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/v1/admin/search?q=${encodeURIComponent(wanted)}`, { signal: abort.signal })
        .then((response) => response.json())
        .then((json: { data?: { hits: SearchHit[] } }) => setFound({ query: wanted, hits: json.data?.hits ?? [] }))
        .catch(() => undefined);
    }, 200);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [wanted]);

  const results = [
    ...pages.filter((page) => page.label.toLowerCase().includes(wanted)),
    ...(found.query === wanted ? found.hits : []),
  ];

  const go = (href: string) => {
    dialog.current?.close();
    router.push(href);
  };

  // Up and down move between the box and the results; Enter in the box opens the first result.
  const onKeyDown = (event: KeyboardEvent) => {
    const buttons = [...(list.current?.querySelectorAll("button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      buttons[Math.min(at + 1, buttons.length - 1)]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (at > 0) buttons[at - 1].focus();
      else input.current?.focus();
    } else if (event.key === "Enter" && event.target === input.current && results[0]) {
      event.preventDefault();
      go(results[0].href);
    }
  };

  return (
    <>
      <dialog
        ref={dialog}
        aria-label="Search the admin"
        onKeyDown={onKeyDown}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        className="m-auto mt-s9 w-[min(36rem,calc(100vw-var(--spacing-s6)))] rounded-card border border-rule bg-surface p-0 text-ink backdrop:bg-navy/60"
      >
        <div className="p-s4">
          <label htmlFor="palette-query" className="text-label font-medium">
            Find a page or an item
          </label>
          <input
            ref={input}
            id="palette-query"
            value={query}
            maxLength={60}
            autoComplete="off"
            onChange={(event) => setQuery(event.target.value)}
            className="mt-s2 min-h-field w-full rounded-button border border-control bg-paper px-s3 text-body"
          />
          <ul ref={list} className="mt-s3 max-h-[50dvh] overflow-y-auto">
            {results.map((item) => (
              <li key={item.kind + item.href + item.label}>
                <button
                  type="button"
                  onClick={() => go(item.href)}
                  className="flex min-h-target w-full items-center justify-between gap-s4 border border-transparent px-s3 text-left text-small hover:border-rule focus-visible:bg-accent-wash"
                >
                  <span className="min-w-0 truncate">{item.label}</span>
                  <span className="shrink-0 text-ink-3">{item.kind}</span>
                </button>
              </li>
            ))}
          </ul>
          <p role="status" className="mt-s2 text-label text-ink-2">
            {results.length ? `${results.length} results` : "Nothing found."}
          </p>
        </div>
      </dialog>
    </>
  );
}
