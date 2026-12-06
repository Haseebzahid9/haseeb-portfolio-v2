"use client";

import { CheckboxField, FormMessage, SelectField } from "@/components/admin/FormControls";
import { Button } from "@/components/public/Button";
import { Field, TextareaField } from "@/components/public/Field";
import type { FieldSpec } from "@/lib/admin-settings-spec";

export type Value = Record<string, unknown>;
export type SkillGroupOption = { name: string; skills: { id: string; name: string }[] };

/** Data some fields need from the page: options filled at run time, and the skills list. */
export type FieldContext = {
  options?: Record<string, { value: string; label: string }[]>;
  skillGroups?: SkillGroupOption[];
};

/** Renders form fields from a spec. Errors are keyed by dotted path, as the server reports them. */
export function SpecFields({
  fields,
  value,
  onChange,
  errors,
  path = "",
  context = {},
}: {
  fields: FieldSpec[];
  value: Value;
  onChange: (next: Value) => void;
  errors: Record<string, string>;
  path?: string;
  context?: FieldContext;
}) {
  const set = (name: string, v: unknown) => onChange({ ...value, [name]: v });
  return (
    <>
      {fields.map((field) => {
        if (field.hideIf && value[field.hideIf]) return null;
        const here = path ? `${path}.${field.name}` : field.name;
        const error = errors[here];
        const current = value[field.name];
        switch (field.kind) {
          case "textarea":
            return <TextareaField key={field.name} label={field.label} hint={field.hint} error={error} value={String(current ?? "")} onChange={(e) => set(field.name, e.target.value)} />;
          case "select": {
            const options = field.options.length ? field.options : (context.options?.[field.name] ?? []);
            return (
              <SelectField
                key={field.name}
                label={field.label}
                options={options}
                blank={field.blank}
                error={error}
                value={String(current ?? (field.blank !== undefined ? "" : (options[0]?.value ?? "")))}
                onChange={(v) => set(field.name, v)}
              />
            );
          }
          case "checkbox":
            return <CheckboxField key={field.name} label={field.label} checked={Boolean(current)} onChange={(v) => set(field.name, v)} />;
          case "lines":
            return (
              <TextareaField
                key={field.name}
                label={field.label}
                hint={field.hint ?? "One per line."}
                error={error ?? Object.entries(errors).find(([k]) => k.startsWith(`${here}.`))?.[1]}
                value={((current as string[] | undefined) ?? []).join("\n")}
                onChange={(e) => set(field.name, e.target.value.split("\n").map((line) => line.trimStart()).filter((line, i, all) => line !== "" || i === all.length - 1))}
              />
            );
          case "skills": {
            const picked = (current as string[] | undefined) ?? [];
            return (
              <fieldset key={field.name} className="flex flex-col gap-s3">
                <legend className="text-label font-medium text-ink">{field.label}</legend>
                {(context.skillGroups ?? []).map((group) => (
                  <div key={group.name}>
                    <p className="text-small text-ink-3">{group.name}</p>
                    <div className="flex flex-wrap gap-x-s5">
                      {group.skills.map((skill) => (
                        <CheckboxField
                          key={skill.id}
                          label={skill.name}
                          checked={picked.includes(skill.id)}
                          onChange={(on) => set(field.name, on ? [...picked, skill.id] : picked.filter((id) => id !== skill.id))}
                        />
                      ))}
                    </div>
                  </div>
                ))}
                {error ? <FormMessage tone="error">{error}</FormMessage> : null}
              </fieldset>
            );
          }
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
                    <SpecFields
                      fields={field.fields}
                      value={row}
                      errors={errors}
                      path={`${here}.${index}`}
                      context={context}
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
                    <Button
                      variant="secondary"
                      onClick={() => set(field.name, [...rows, field.fields.some((f) => f.kind === "checkbox") ? { visible: true } : {}])}
                    >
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
