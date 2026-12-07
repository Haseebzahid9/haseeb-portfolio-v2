"use client";

import { useEffect, useState } from "react";

const EVENT = "admin-toast";
const SHOWN_MS = 4000;

/** Confirms a change that worked. Errors stay beside the control that caused them. */
export function toast(text: string) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(EVENT, { detail: text }));
}

export function Toaster() {
  const [message, setMessage] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (event: Event) => {
      clearTimeout(timer);
      setMessage({ id: Date.now(), text: (event as CustomEvent<string>).detail });
      timer = setTimeout(() => setMessage(null), SHOWN_MS);
    };
    window.addEventListener(EVENT, show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(EVENT, show);
    };
  }, []);

  return (
    <div role="status" className="pointer-events-none fixed right-s4 bottom-s4 z-50">
      {message ? (
        <p key={message.id} className="admin-enter border border-success bg-surface px-s4 py-s3 text-small text-ink">
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
