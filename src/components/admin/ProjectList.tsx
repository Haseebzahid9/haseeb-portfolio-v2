"use client";

import { CaretDown } from "@phosphor-icons/react/dist/ssr/CaretDown";
import { CaretUp } from "@phosphor-icons/react/dist/ssr/CaretUp";
import { DotsSixVertical } from "@phosphor-icons/react/dist/ssr/DotsSixVertical";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson } from "@/components/admin/api";
import { EditPill } from "@/components/admin/EditCard";
import { FormMessage, SelectField } from "@/components/admin/FormControls";
import { RowActions } from "@/components/admin/RowActions";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";
import { Chip } from "@/components/ui/Cards";
import { ProgressRing } from "@/components/ui/Indicators";

export type ProjectRow = {
  id: string;
  slug: string;
  title: string;
  publication: "draft" | "published" | "archived";
  featuredOrder: number | null;
  needsReview: boolean;
  /** Which of the parts a good project page has: summary, section, cover, demo or screenshots. */
  parts: number;
};

const MAX = 4;
const icon = "inline-grid size-target shrink-0 place-items-center rounded-chip border border-rule bg-surface text-ink-2 transition-transform duration-(--dur-press) hover:border-accent hover:text-accent-strong active:scale-[0.97] disabled:opacity-40";

/** The home page projects: drag to reorder, or use the arrow buttons. */
function Featured({ rows }: { rows: ProjectRow[] }) {
  const router = useRouter();
  const saved = rows.filter((r) => r.featuredOrder !== null).sort((a, b) => a.featuredOrder! - b.featuredOrder!).map((r) => r.id);
  const [ids, setIds] = useState(saved);
  const [dragged, setDragged] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const changed = ids.join() !== saved.join();
  const title = (id: string) => rows.find((r) => r.id === id)?.title ?? "";
  const rest = rows.filter((r) => r.publication === "published" && !ids.includes(r.id));

  const place = (id: string, at: number) => {
    setIds((current) => {
      const next = current.filter((x) => x !== id);
      next.splice(at, 0, id);
      return next;
    });
    setMessage(null);
  };

  async function save() {
    setBusy(true);
    const result = await sendJson("/api/v1/admin/projects/featured", "PUT", { ids });
    setBusy(false);
    if (!result.ok) return setMessage({ tone: "error", text: result.fields.ids ?? result.message });
    setMessage({ tone: "ok", text: "Home page updated." });
    router.refresh();
  }

  return (
    <section aria-labelledby="featured-heading" className="flex flex-col gap-s4 rounded-card border border-rule bg-surface p-s5 shadow-card">
      <h2 id="featured-heading" className="text-subheading">
        On your home page ({ids.length} of {MAX})
      </h2>
      <p className="text-small text-ink-2">The first one is shown first. Drag a row, or use the arrows.</p>
      <ol className="flex flex-col gap-s2">
        {ids.map((id, index) => (
          <li
            key={id}
            draggable
            onDragStart={() => setDragged(id)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => dragged && place(dragged, index)}
            className="flex cursor-grab items-center gap-s3 rounded-card border border-rule bg-paper p-s2 hover:border-accent"
          >
            <DotsSixVertical size={18} aria-hidden="true" className="shrink-0 text-ink-3" />
            <span className="inline-grid size-chip shrink-0 place-items-center rounded-chip bg-accent text-label text-on-accent">{index + 1}</span>
            <span className="min-w-0 flex-1 text-small font-medium wrap-break-word">{title(id)}</span>
            <button type="button" className={icon} disabled={index === 0} onClick={() => place(id, index - 1)} aria-label={`Move up: ${title(id)}`}>
              <CaretUp size={16} aria-hidden="true" />
            </button>
            <button type="button" className={icon} disabled={index === ids.length - 1} onClick={() => place(id, index + 1)} aria-label={`Move down: ${title(id)}`}>
              <CaretDown size={16} aria-hidden="true" />
            </button>
            <button type="button" className={icon} onClick={() => (setIds((c) => c.filter((x) => x !== id)), setMessage(null))} aria-label={`Remove from home: ${title(id)}`}>
              <X size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
      {ids.length < MAX && rest.length ? (
        <SelectField label="Add a published project" blank="Choose a project" value="" options={rest.map((r) => ({ value: r.id, label: r.title }))} onChange={(id) => id && place(id, ids.length)} />
      ) : null}
      <div className="flex flex-wrap items-center gap-s4">
        <Button loading={busy} disabled={!changed} onClick={save}>
          Save home page
        </Button>
        {message ? <FormMessage tone={message.tone}>{message.text}</FormMessage> : null}
      </div>
    </section>
  );
}

const states = [
  ["all", "All"],
  ["published", "Published"],
  ["draft", "Drafts"],
  ["review", "Needs review"],
] as const;

/** Every project with its state, completeness and actions, with search and a state filter (FR-059). */
export function ProjectList({ rows }: { rows: ProjectRow[] }) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<(typeof states)[number][0]>("all");
  const shown = rows.filter(
    (r) => r.title.toLowerCase().includes(query.trim().toLowerCase()) && (state === "all" || (state === "review" ? r.needsReview : r.publication === state)),
  );
  return (
    <div className="mt-s6 grid items-start gap-s6 xl:grid-cols-12">
      <div className="flex min-w-0 flex-col gap-s4 xl:col-span-7">
        <Field label="Search projects" type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        <div role="group" aria-label="Show" className="inline-flex flex-wrap gap-s1 self-start rounded-card border border-rule bg-surface p-s1 shadow-card">
          {states.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={state === value}
              onClick={() => setState(value)}
              className="min-h-target-fine rounded-chip px-s4 text-small text-ink-2 transition-[color,transform] duration-(--dur-press) hover:text-accent-strong active:scale-[0.97] aria-pressed:bg-accent aria-pressed:text-on-accent pointer-coarse:min-h-target"
            >
              {label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="text-small text-ink-2">
          {shown.length === 1 ? "1 project" : `${shown.length} projects`}
        </p>
        <ul className="flex flex-col gap-s3">
          {shown.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-s4 rounded-card border border-rule bg-surface p-s4 shadow-card hover:border-accent">
              <ProgressRing value={p.parts} total={4} label={`Completeness of ${p.title}`} size={44} />
              <div className="min-w-0 flex-1">
                <p className="font-medium wrap-break-word">{p.title}</p>
                <p className="mt-s1 flex flex-wrap gap-s2">
                  <Chip>{p.publication === "published" ? "Published" : p.publication === "draft" ? "Draft" : "Archived"}</Chip>
                  {p.featuredOrder !== null ? <Chip className="border-transparent bg-accent-wash text-accent-strong">Home {p.featuredOrder}</Chip> : null}
                  {p.needsReview ? <Chip className="border-transparent bg-note-wash text-note">Needs review</Chip> : null}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-s3">
                <Link href={`/haseebali1977/projects/${p.id}`} className="rounded-button">
                  <EditPill />
                  <span className="sr-only">Edit {p.title}</span>
                </Link>
                {p.publication === "published" ? (
                  <Link href={`/projects/${p.slug}`} className="text-link text-small">
                    View<span className="sr-only"> {p.title}</span>
                  </Link>
                ) : null}
                <RowActions
                  actions={[
                    p.publication === "published"
                      ? { label: "Unpublish", url: `/api/v1/admin/projects/${p.id}/unpublish`, method: "POST" }
                      : { label: "Publish", url: `/api/v1/admin/projects/${p.id}/publish`, method: "POST", variant: "primary" },
                  ]}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="min-w-0 xl:col-span-5">
        <Featured key={rows.map((r) => r.featuredOrder).join()} rows={rows} />
      </div>
    </div>
  );
}
