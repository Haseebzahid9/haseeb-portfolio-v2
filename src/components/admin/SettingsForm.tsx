"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson, useUnsavedGuard } from "@/components/admin/api";
import { FormMessage } from "@/components/admin/FormControls";
import { SpecFields } from "@/components/admin/SpecFields";
import { Button } from "@/components/public/Button";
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
      <SpecFields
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
