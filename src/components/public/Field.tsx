import { useId } from "react";
import { WarningCircle } from "@phosphor-icons/react/dist/ssr/WarningCircle";
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/ui/Icon";

type ShellProps = {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
};

// UI_UX 7.9: surface fill, 1 px control border, 6 px radius, 48 px height, 16 px or larger text.
const control =
  "w-full rounded-button border bg-surface px-s3 text-body text-ink placeholder:text-ink-3 " +
  "transition-[border-color] duration-(--dur-2) ease-out " +
  "focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";

function Shell({
  id,
  label,
  hint,
  error,
  required,
  className,
  children,
}: ShellProps & { id: string; children: (aria: { describedBy?: string; invalid: boolean }) => ReactNode }) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("flex flex-col gap-s2", className)}>
      <label htmlFor={id} className="text-label font-medium text-ink">
        {label}
        {required ? <span className="font-normal text-ink-2"> (required)</span> : null}
      </label>
      {hint ? (
        <p id={hintId} className="text-small text-ink-3">
          {hint}
        </p>
      ) : null}
      {children({ describedBy, invalid: Boolean(error) })}
      {error ? (
        <p id={errorId} className="flex items-start gap-s2 text-small text-danger">
          <Icon icon={WarningCircle} size="inline" className="mt-s1" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

type InputProps = ShellProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "required" | "id"> & {
    inputClassName?: string;
    startAdornment?: ReactNode;
    endAdornment?: ReactNode;
  };

/** Single-line field with label above, optional hint, and inline error linked by aria-describedby. */
export function Field({
  label,
  hint,
  error,
  required,
  className,
  inputClassName,
  startAdornment,
  endAdornment,
  ...rest
}: InputProps) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      {({ describedBy, invalid }) => (
        <div className="relative">
          {startAdornment ? (
            <span className="admin-login-field-leading absolute inset-y-0 left-s4 flex items-center text-ink-2">
              {startAdornment}
            </span>
          ) : null}
          <input
            id={id}
            required={required}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            className={cn(
              control,
              "min-h-field",
              inputClassName,
              endAdornment ? "pr-s10" : undefined,
              invalid ? "border-danger" : "border-control",
            )}
            {...rest}
          />
          {endAdornment ? <span className="absolute inset-y-0 right-s1 flex items-center">{endAdornment}</span> : null}
        </div>
      )}
    </Shell>
  );
}

type TextareaProps = ShellProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className" | "required" | "id">;

/** Multi-line field, minimum 160 px tall, vertical resize only. */
export function TextareaField({ label, hint, error, required, className, ...rest }: TextareaProps) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error} required={required} className={className}>
      {({ describedBy, invalid }) => (
        <textarea
          id={id}
          required={required}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={cn(control, "min-h-40 resize-y py-s3", invalid ? "border-danger" : "border-control")}
          {...rest}
        />
      )}
    </Shell>
  );
}
