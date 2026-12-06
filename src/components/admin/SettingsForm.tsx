"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson, useUnsavedGuard } from "@/components/admin/api";
import { CheckboxField, FormMessage, SelectField } from "@/components/admin/FormControls";
import { Button } from "@/components/public/Button";
import { Field, TextareaField } from "@/components/public/Field";
import type { FieldSpec, GroupSpec } from "@/lib/admin-settings-spec";

type Value = Record<string, unknown>;

/** Blank text is "not set": it is left out so the schema's optional fields stay optional. */
function clean(fields: FieldSpec[], value: Value): Value {
  const out: Value = {};
  for (const field of fields) {
    const raw = value[field.name];
    if (field.kind === "list") {
      const rows = ((raw as Value[] | undefined) ?? [])
        .map((row) => clean(field.fields, row))
        .filter((row) => Object.entries(row).some(([, v]) => typeof v !== "boolean" && v !== undefined));
      out[field.name] = rows;
    } else if (field.kind === "checkbox") out[field.name] = Boolean(raw);
    else if (field.kind === "select") out[field.name] = typeof raw === "string" && raw ? raw : field.options[0].value;
    else if (field.kind === "number") {
      if (raw !== "" && raw !== undefined && raw !== null) out[field.name] = Number(raw);
    } else if (typeof raw === "string" && raw.trim() !== "") out[field.name] = raw.trim();
  }
  return out;
}

function Fields({
  fields,
  value,
  onChange,
  errors,
  path,
}: {
  fields: FieldSpec[];
  value: Value;
  onChange: (next: Value) => void;
  errors: Record<string, string>;
  path: string;
}) {
  const set = (name: string, v: unknown) => onChange({ ...value, [name]: v });
  return (
    <>
      {fields.map((field) => {
        const here = path ? `${path}.${field.name}` : field.name;
        const error = errors[here];
        const current = value[field.name];
        switch (field.kind) {
          case "textarea":
            return (
              <TextareaField key={field.name} label={field.label} hint={field.hint} error={error} value={String(current ?? "")} onChange={(e) => set(field.name, e.target.value)} />
            );
          case "select":
            return (
              <SelectField key={field.name} label={field.label} options={field.options} error={error} value={String(current ?? field.options[0].value)} onChange={(v) => set(field.name, v)} />
            );
          case "checkbox":
            return <CheckboxField key={field.name} label={field.label} checked={Boolean(current)} onChange={(v) => set(field.name, v)} />;
          case "list": {
            const rows = (current as Value[] | undefined) ?? [];
            return (
              <fieldset key={field.name} className="flex flex-col gap-s4">
                <legend className="text-label font-medium text-ink">{field.label}</legend>
                {rows.map((row, index) => (
                  <div key={index} className="flex flex-col gap-s3 rounded-plate border border-rule p-s4">
                    <p className="text-small font-medium">
                      {field.itemLabel} {index + 1}
                    </p>
                    <Fields
                      fields={field.fields}
                      value={row}
                      errors={errors}
                      path={`${here}.${index}`}
                      onChange={(next) => set(field.name, rows.map((r, i) => (i === index ? next : r)))}
                    />
                    <div>
                      <Button variant="quiet" onClick={() => set(field.name, rows.filter((_, i) => i !== index))}>
                        Remove {field.itemLabel.toLowerCase()} {index + 1}
                      </Button>
                    </div>
                  </div>
                ))}
                {rows.length < field.max ? (
                  <div>
                    <Button variant="secondary" onClick={() => set(field.name, [...rows, field.fields.some((f) => f.kind === "checkbox") ? { visible: true } : {}])}>
                      Add {field.itemLabel.toLowerCase()}
                    </Button>
                  </div>
                ) : null}
                {errors[here] ? <FormMessage tone="error">{errors[here]}</FormMessage> : null}
              </fieldset>
            );
          }
          default:
            return (
              <Field
                key={field.name}
                label={field.label}
                hint={field.hint}
                error={error}
                type={field.kind === "email" ? "email" : field.kind === "number" ? "number" : field.kind === "url" ? "url" : "text"}
                value={String(current ?? "")}
                onChange={(e) => set(field.name, e.target.value)}
              />
            );
        }
      })}
    </>
  );
}

/** Edits one settings group and saves it with PUT (FR-086 to FR-089). */
export function SettingsForm({
  settingKey,
  spec,
  initial,
  updatedAt,
}: {
  settingKey: string;
  spec: GroupSpec;
  initial: Value;
  updatedAt: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState<Value>(initial);
  const [stamp, setStamp] = useState(updatedAt);
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<{ tone: "error" | "ok"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);
  useUnsavedGuard(dirty);

  async function save() {
    setSaving(true);
    setMessage(null);
    const body = clean(spec.fields, value);
    if (spec.stampToday) body[spec.stampToday] = new Date().toISOString().slice(0, 10);
    const result = await sendJson<{ updatedAt: string }>(`/api/v1/admin/settings/${settingKey}`, "PUT", {
      expectedUpdatedAt: stamp,
      value: body,
    });
    setSaving(false);
    if (!result.ok) {
      setErrors(result.fields);
      return setMessage({ tone: "error", text: result.message });
    }
    setErrors({});
    setStamp(result.data.updatedAt);
    setDirty(false);
    setMessage({ tone: "ok", text: "Saved. The public pages update shortly." });
    router.refresh();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="flex max-w-form flex-col gap-s5"
    >
      <Fields
        fields={spec.fields}
        value={value}
        errors={errors}
        path=""
        onChange={(next) => {
          setValue(next);
          setDirty(true);
        }}
      />
      <div className="flex flex-wrap items-center gap-s4">
        <Button type="submit" loading={saving}>
          Save changes
        </Button>
        {message ? <FormMessage tone={message.tone}>{message.text}</FormMessage> : null}
      </div>
    </form>
  );
}
