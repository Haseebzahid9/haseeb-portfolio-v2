"use client";

import { X } from "@phosphor-icons/react/dist/ssr/X";
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

/**
 * A modal built on the native dialog element. showModal() makes the rest of the page inert, traps focus inside, closes
 * on Escape and returns focus to the control that opened it. "dialog" is centred; "sheet" fills the right side on
 * wide screens and the whole screen on phones. Square corners, a border, no shadow. Closing it calls onClose, so the
 * owner of the state stays in charge (Escape, the close button and a click on the backdrop all end up there).
 */
export function Dialog({
  open,
  onClose,
  title,
  variant = "dialog",
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  variant?: "dialog" | "sheet";
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself, not on its content.
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto max-h-dvh max-w-full border border-ink bg-surface p-0 text-ink backdrop:bg-navy/70",
        variant === "sheet" ? "h-dvh w-full md:mr-0 md:max-w-3xl md:border-y-0 md:border-r-0" : "w-full max-w-form",
        className,
      )}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-s4 border-b border-rule px-s5 py-s3">
          <p className="text-subheading font-semibold">{title}</p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-target min-w-target items-center justify-center text-ink-2 hover:text-ink"
          >
            <Icon icon={X} />
            <span className="sr-only">Close</span>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-s5">{children}</div>
      </div>
    </dialog>
  );
}
