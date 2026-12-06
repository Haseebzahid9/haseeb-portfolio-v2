"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson, useUnsavedGuard } from "@/components/admin/api";
import { FormMessage } from "@/components/admin/FormControls";
import { SpecFields, type FieldContext, type Value } from "@/components/admin/SpecFields";
import { Button } from "@/components/public/Button";
import { contentSpec } from "@/lib/admin-content-spec";
import type { ContentResource } from "@/lib/schemas/content";

type Item = Value & { id: string; updatedAt?: string };

/** Empty lines in list fields are dropped before saving. */
function prepare(resource: ContentResource, value: Value): Value {
  const out: Value = { ...value };
  for (const field of contentSpec[resource].fields) {
    if (field.kind === "lines") out[field.name] = ((out[field.name] as string[]) ?? []).map((s) => s.trim()).filter(Boolean);
  }
  delete out.id;
  delete out.updatedAt;
  return out;
}

function ItemForm({
  resource,
  initial,
  context,
  onDone,
  onDirty,
}: {
  resource: ContentResource;
  initial: Item | null;
  context: FieldContext;
  onDone: () => void;
  onDirty: (dirty: boolean) => void;
}) {
  const spec = contentSpec[resource];
  const router = useRouter();
  const [value, setValue] = useState<Value>(initial ?? spec.blank);
  const [stamp, setStamp] = useState(initial?.updatedAt ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState("");
  const base = `/api/v1/admin/${resource}`;

  async function save() {
    setBusy("save");
    setMsg(null);
    const body = { ...prepare(resource, value), ...(stamp ? { expectedUpdatedAt: stamp } : {}) };
    const result = initial
      ? await sendJson<{ updatedAt?: string }>(`${base}/${initial.id}`, "PATCH", body)
      : await sendJson<{ updatedAt?: string }>(base, "POST", body);
    setBusy("");
    if (!result.ok) {
      setErrors(result.fields);
      return setMsg({ tone: "error", text: result.message });
    }
    setErrors({});
    setStamp(result.data.updatedAt ?? null);
    onDirty(false);
    setMsg({ tone: "ok", text: "Saved." });
    if (!initial) {
      setValue(spec.blank);
      onDone();
    }
    router.refresh();
  }

  async function remove() {
    if (!initial || !window.confirm(`Delete this ${spec.itemLabel} for good?`)) return;
    setBusy("delete");
    let result = await sendJson(`${base}/${initial.id}`, "DELETE");
    const linked = !result.ok && result.status === 409 ? (result.details?.linked as string[] | undefined) : undefined;
    if (linked?.length && window.confirm(`This ${spec.itemLabel} is used by: ${linked.join("; ")}. Unlink it everywhere and delete?`)) {
      result = await sendJson(`${base}/${initial.id}?unlink=true`, "DELETE");
    }
    setBusy("");
    if (!result.ok) return setMsg({ tone: "error", text: result.message });
    onDirty(false);
    router.refresh();
  }

  return (
    <form
      className="flex flex-col gap-s4"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <SpecFields
        fields={spec.fields}
        value={value}
        errors={errors}
        context={context}
        onChange={(next) => {
          setValue(next);
          onDirty(true);
        }}
      />
      <div className="flex flex-wrap items-center gap-s3">
        <Button type="submit" loading={busy === "save"}>
          {initial ? "Save" : `Add ${spec.itemLabel}`}
        </Button>
        {initial ? (
          <Button variant="danger" loading={busy === "delete"} onClick={remove}>
            Delete
          </Button>
        ) : (
          <Button variant="quiet" onClick={onDone}>
            Cancel
          </Button>
        )}
        {msg ? <FormMessage tone={msg.tone}>{msg.text}</FormMessage> : null}
      </div>
    </form>
  );
}

/** List, add, edit, delete, hide and reorder one kind of content (FR-073 to FR-077, FR-117). */
export function ResourceEditor({
  resource,
  items,
  context = {},
}: {
  resource: ContentResource;
  items: Item[];
  context?: FieldContext;
}) {
  const spec = contentSpec[resource];
  const router = useRouter();
  const [order, setOrder] = useState(items.map((i) => i.id));
  const [adding, setAdding] = useState(false);
  const [dirtyIds, setDirtyIds] = useState<Set<string>>(new Set());
  const [orderMsg, setOrderMsg] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  // The server list wins after a refresh, but a pending reorder is kept.
  const known = new Map(items.map((i) => [i.id, i]));
  const ordered = [...order.filter((id) => known.has(id)), ...items.map((i) => i.id).filter((id) => !order.includes(id))];
  const orderChanged = ordered.join() !== items.map((i) => i.id).join();
  useUnsavedGuard(dirtyIds.size > 0 || orderChanged);

  const markDirty = (id: string) => (dirty: boolean) =>
    setDirtyIds((prev) => {
      const next = new Set(prev);
      if (dirty) next.add(id);
      else next.delete(id);
      return next;
    });

  const move = (index: number, by: -1 | 1) => {
    const next = [...ordered];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    setOrder(next);
    setOrderMsg(null);
  };

  async function saveOrder() {
    setBusy(true);
    const result = await sendJson(`/api/v1/admin/${resource}/order`, "PUT", { ids: ordered });
    setBusy(false);
    if (!result.ok) return setOrderMsg({ tone: "error", text: result.message });
    setOrderMsg({ tone: "ok", text: "Order saved." });
    router.refresh();
  }

  const titleOf = (item: Item) =>
    spec.titleKeys
      .map((k) => item[k])
      .filter(Boolean)
      .join(", ") || `Untitled ${spec.itemLabel}`;

  return (
    <div className="flex max-w-form flex-col gap-s5">
      {adding ? (
        <section aria-label={`New ${spec.itemLabel}`} className="rounded-plate border border-rule p-s4">
          <h2 className="mb-s4 text-subheading">New {spec.itemLabel}</h2>
          <ItemForm resource={resource} initial={null} context={context} onDone={() => setAdding(false)} onDirty={markDirty("new")} />
        </section>
      ) : (
        <div>
          <Button onClick={() => setAdding(true)}>Add {spec.itemLabel}</Button>
        </div>
      )}
      {ordered.length ? (
        <ol className="flex flex-col gap-s3">
          {ordered.map((id, index) => {
            const item = known.get(id)!;
            return (
              <li key={id} className="rounded-plate border border-rule">
                <details>
                  <summary className="flex min-h-target cursor-pointer items-center justify-between gap-s3 px-s4 py-s2">
                    <span className="min-w-0 wrap-break-word">
                      <span className="font-medium">{titleOf(item)}</span>
                      {item.isVisible === false ? <span className="text-small text-ink-2"> (hidden)</span> : null}
                    </span>
                    <span className="text-small text-ink-2">Edit</span>
                  </summary>
                  <div className="border-t border-rule p-s4">
                    <ItemForm resource={resource} initial={item} context={context} onDone={() => undefined} onDirty={markDirty(id)} />
                  </div>
                </details>
                <div className="flex gap-s2 border-t border-rule px-s4 py-s2">
                  <Button variant="quiet" disabled={index === 0} onClick={() => move(index, -1)}>
                    Move up<span className="sr-only">: {titleOf(item)}</span>
                  </Button>
                  <Button variant="quiet" disabled={index === ordered.length - 1} onClick={() => move(index, 1)}>
                    Move down<span className="sr-only">: {titleOf(item)}</span>
                  </Button>
                </div>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="text-body text-ink-2">Nothing here yet.</p>
      )}
      {orderChanged || orderMsg ? (
        <div className="flex flex-wrap items-center gap-s4">
          {orderChanged ? (
            <Button loading={busy} onClick={saveOrder}>
              Save order
            </Button>
          ) : null}
          {orderMsg ? <FormMessage tone={orderMsg.tone}>{orderMsg.text}</FormMessage> : null}
        </div>
      ) : null}
    </div>
  );
}
