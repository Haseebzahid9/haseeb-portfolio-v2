import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const control =
  "w-full rounded-control border bg-surface px-s3 text-body text-ink focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";

/** A labelled select with an inline error, matching the Field primitive. */
export function SelectField({
  label,
  value,
  onChange,
  options,
  error,
  blank,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  error?: string;
  blank?: string;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-s2">
      <label htmlFor={id} className="text-label font-medium text-ink">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(control, "min-h-field", error ? "border-danger" : "border-control")}
      >
        {blank !== undefined ? <option value="">{blank}</option> : null}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {error ? (
        <p id={`${id}-error`} className="text-small text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex min-h-target items-center gap-s3 text-body">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="size-5 accent-accent" />
      {label}
    </label>
  );
}

export function FormMessage({ tone, children }: { tone: "error" | "ok"; children: ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={cn("text-small", tone === "error" ? "text-danger" : "text-success")}>
      {children}
    </p>
  );
}
