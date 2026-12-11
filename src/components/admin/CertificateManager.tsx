"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { sendJson, useUnsavedGuard } from "@/components/admin/api";
import { FormMessage } from "@/components/admin/FormControls";
import { ItemForm, prepare, type Item } from "@/components/admin/ResourceEditor";
import { Button } from "@/components/public/Button";
import { imageUrl } from "@/lib/media";

type Message = { tone: "error" | "ok"; text: string };

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

function issued(value: unknown): string {
  if (typeof value !== "string" || !value) return "";
  const date = new Date(value.length === 7 ? `${value}-01` : value);
  return Number.isNaN(date.getTime()) ? "" : monthFormat.format(date);
}

/** Certificates as a grid of cards with their pictures: add, edit, show or hide, reorder and delete (FR-117). */
export function CertificateManager({ items }: { items: Item[] }) {
  const router = useRouter();
  const editor = useRef<HTMLDialogElement>(null);
  const remover = useRef<HTMLDialogElement>(null);
  const [order, setOrder] = useState(items.map((i) => i.id));
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [dirty, setDirty] = useState(false);
  const [toDelete, setToDelete] = useState<Item | null>(null);
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<Message | null>(null);

  const known = new Map(items.map((i) => [i.id, i]));
  const ordered = [...order.filter((id) => known.has(id)), ...items.map((i) => i.id).filter((id) => !order.includes(id))];
  const orderChanged = ordered.join() !== items.map((i) => i.id).join();
  useUnsavedGuard(dirty || orderChanged);

  const nameOf = (item: Item) => String(item.name || "Untitled certificate");

  function open(id: string | "new") {
    setEditing(id);
    setDirty(false);
    editor.current?.showModal();
  }

  function closeEditor() {
    if (dirty && !window.confirm("Close without saving your changes?")) return;
    setDirty(false);
    setEditing(null);
    editor.current?.close();
  }

  function move(index: number, by: -1 | 1) {
    const next = [...ordered];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setOrder(next);
    setMsg(null);
  }

  async function saveOrder() {
    setBusy("order");
    const result = await sendJson("/api/v1/admin/certifications/order", "PUT", { ids: ordered });
    setBusy("");
    if (!result.ok) return setMsg({ tone: "error", text: result.message });
    setMsg({ tone: "ok", text: "Order saved." });
    router.refresh();
  }

  async function toggleVisible(item: Item) {
    setBusy(`vis-${item.id}`);
    const body = { ...prepare("certifications", item), isVisible: item.isVisible === false, ...(item.updatedAt ? { expectedUpdatedAt: item.updatedAt } : {}) };
    const result = await sendJson(`/api/v1/admin/certifications/${item.id}`, "PATCH", body);
    setBusy("");
    if (!result.ok) return setMsg({ tone: "error", text: result.message });
    setMsg(null);
    router.refresh();
  }

  async function confirmDelete() {
    if (!toDelete) return;
    setBusy("delete");
    const url = `/api/v1/admin/certifications/${toDelete.id}`;
    let result = await sendJson(url, "DELETE");
    const linked = !result.ok && result.status === 409 ? (result.details?.linked as string[] | undefined) : undefined;
    if (linked?.length && window.confirm(`This certificate is used by: ${linked.join("; ")}. Unlink it everywhere and delete?`)) {
      result = await sendJson(`${url}?unlink=true`, "DELETE");
    }
    setBusy("");
    remover.current?.close();
    setToDelete(null);
    if (!result.ok) return setMsg({ tone: "error", text: result.message });
    setMsg({ tone: "ok", text: "Certificate deleted." });
    router.refresh();
  }

  const current = editing && editing !== "new" ? (known.get(editing) ?? null) : null;

  return (
    <div className="flex flex-col gap-s5">
      <div className="flex flex-wrap items-center gap-s4">
        <Button onClick={() => open("new")}>Add certificate</Button>
        {orderChanged ? (
          <Button variant="outline" loading={busy === "order"} onClick={saveOrder}>
            Save order
          </Button>
        ) : null}
        {msg ? <FormMessage tone={msg.tone}>{msg.text}</FormMessage> : null}
      </div>

      {ordered.length ? (
        <ol className="grid gap-s5 md:grid-cols-2">
          {ordered.map((id, index) => {
            const item = known.get(id)!;
            const hidden = item.isVisible === false;
            const picture = typeof item.imageBase === "string" && item.imageBase ? item.imageBase : null;
            return (
              <li
                key={id}
                style={{ "--step": index } as React.CSSProperties}
                className="admin-enter flex flex-col overflow-hidden rounded-card border border-rule bg-surface shadow-card"
              >
                <button
                  type="button"
                  onClick={() => open(id)}
                  className="group flex aspect-4/3 w-full items-center justify-center overflow-hidden bg-sunken"
                >
                  <span className="sr-only">Edit {nameOf(item)}</span>
                  {picture ? (
                    // eslint-disable-next-line @next/next/no-img-element -- Stored derivative, shown whole.
                    <img
                      src={imageUrl(picture, 640, "site")}
                      alt={String(item.imageAlt ?? "")}
                      className="max-h-full w-auto max-w-full object-contain p-s2 transition-transform duration-(--dur-hover) ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="text-small text-ink-2" aria-hidden="true">
                      No picture yet. Press to add one.
                    </span>
                  )}
                </button>
                <div className="flex flex-1 flex-col gap-s2 p-s4">
                  <h2 className="wrap-break-word text-subheading">{nameOf(item)}</h2>
                  <p className="text-small text-ink-2">
                    {[item.issuer, issued(item.issueMonth)].filter(Boolean).join(", ") || "No issuer yet"}
                  </p>
                  <p className="text-small text-ink-2">
                    {hidden ? "Hidden from the site" : "Shown on the site"}
                    {picture ? "" : ", no picture"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-s2 border-t border-rule px-s3 py-s2">
                  <Button variant="outline" onClick={() => open(id)}>
                    Edit<span className="sr-only">: {nameOf(item)}</span>
                  </Button>
                  <Button variant="text" loading={busy === `vis-${id}`} onClick={() => toggleVisible(item)}>
                    {hidden ? "Show" : "Hide"}
                    <span className="sr-only">: {nameOf(item)}</span>
                  </Button>
                  <Button variant="text" disabled={index === 0} onClick={() => move(index, -1)}>
                    Earlier<span className="sr-only">: {nameOf(item)}</span>
                  </Button>
                  <Button variant="text" disabled={index === ordered.length - 1} onClick={() => move(index, 1)}>
                    Later<span className="sr-only">: {nameOf(item)}</span>
                  </Button>
                  <Button
                    variant="danger"
                    onClick={() => {
                      setToDelete(item);
                      remover.current?.showModal();
                    }}
                  >
                    Delete<span className="sr-only">: {nameOf(item)}</span>
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-body text-ink-2">No certificates yet. Add the first one.</p>
      )}

      <dialog
        ref={editor}
        aria-label={current ? `Edit ${nameOf(current)}` : "New certificate"}
        onCancel={(event) => {
          event.preventDefault();
          closeEditor();
        }}
        className="m-auto max-h-[90dvh] w-[min(40rem,calc(100vw-var(--spacing-s6)))] overflow-y-auto rounded-card border border-rule bg-surface p-s5 backdrop:bg-navy/60"
      >
        <div className="mb-s4 flex items-center justify-between gap-s3">
          <h2 className="text-subheading">{current ? "Edit certificate" : "New certificate"}</h2>
          <Button variant="text" onClick={closeEditor}>
            Close
          </Button>
        </div>
        {editing ? (
          <ItemForm
            key={editing + (current?.updatedAt ?? "")}
            resource="certifications"
            initial={current}
            context={{}}
            onDone={() => {
              setDirty(false);
              setEditing(null);
              editor.current?.close();
            }}
            onDirty={setDirty}
          />
        ) : null}
      </dialog>

      <dialog
        ref={remover}
        aria-label="Delete certificate"
        className="m-auto w-[min(28rem,calc(100vw-var(--spacing-s6)))] rounded-card border border-rule bg-surface p-s5 backdrop:bg-navy/60"
      >
        <h2 className="text-subheading">Delete this certificate?</h2>
        <p className="mt-s3 text-body text-ink-2">
          {toDelete ? `${nameOf(toDelete)} and its pictures will be removed for good.` : ""} Use Hide instead to keep it but take it off the site.
        </p>
        <div className="mt-s5 flex flex-wrap gap-s3">
          <Button variant="danger" loading={busy === "delete"} onClick={confirmDelete}>
            Delete
          </Button>
          <Button
            variant="text"
            onClick={() => {
              remover.current?.close();
              setToDelete(null);
            }}
          >
            Cancel
          </Button>
        </div>
      </dialog>
    </div>
  );
}