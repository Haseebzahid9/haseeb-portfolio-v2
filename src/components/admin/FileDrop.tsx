"use client";

import { UploadSimple } from "@phosphor-icons/react/dist/ssr/UploadSimple";
import { useRef, useState, type DragEvent } from "react";
import { cn } from "@/lib/cn";

/**
 * A large drop area that is also the file picker. The real file input covers the whole box, so clicking, the keyboard
 * and dropping a file all work, and the chosen name is shown before anything is uploaded.
 */
export function FileDrop({ id, accept, hint, onFile }: { id: string; accept: string; hint: string; onFile: (file: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [over, setOver] = useState(false);

  const take = (file: File | null) => {
    setName(file?.name ?? "");
    onFile(file);
  };
  const drag = (event: DragEvent, inside: boolean) => {
    event.preventDefault();
    setOver(inside);
  };

  return (
    <div
      onDragOver={(event) => drag(event, true)}
      onDragLeave={(event) => drag(event, false)}
      onDrop={(event) => {
        drag(event, false);
        take(event.dataTransfer.files?.[0] ?? null);
        if (input.current) input.current.value = "";
      }}
      className={cn(
        "relative flex w-full flex-col items-center gap-s2 rounded-card border-2 border-dashed p-s5 text-center transition-colors",
        "focus-within:border-accent focus-within:bg-accent-wash hover:border-accent",
        over ? "border-accent bg-accent-wash" : "border-control bg-surface",
      )}
    >
      <span aria-hidden="true" className="inline-grid size-icon place-items-center rounded-chip bg-accent-wash text-accent-strong">
        <UploadSimple size={20} />
      </span>
      <span className="text-small font-semibold wrap-anywhere">{name || "Choose a file or drop it here"}</span>
      <span className="text-label text-ink-3">{hint}</span>
      <input ref={input} id={id} type="file" accept={accept} onChange={(event) => take(event.target.files?.[0] ?? null)} className="absolute inset-0 size-full cursor-pointer opacity-0" />
    </div>
  );
}
