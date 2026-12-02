import { cn } from "@/lib/cn";

/** A fact the owner has not supplied, marked so nobody reads it as real copy. */
export function Tbd({ children, className }: { children: string; className?: string }) {
  return (
    <span
      className={cn(
        "box-decoration-clone rounded-plate border border-dashed border-control px-s1 text-ink-2",
        className,
      )}
    >
      {children.startsWith("[TBD]") ? children : `[TBD] ${children}`}
    </span>
  );
}

/** Shows a value, or marks it when it is a placeholder. */
export function Fact({ value }: { value: string }) {
  return value.startsWith("[TBD]") ? <Tbd>{value}</Tbd> : <>{value}</>;
}
