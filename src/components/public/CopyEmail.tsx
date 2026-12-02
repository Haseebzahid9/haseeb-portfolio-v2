"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/public/Button";

const CONFIRM_MS = 2000;

/** Public email with copy-to-clipboard (FR-009, FR-010). Without the Clipboard API the address is selected. */
export function CopyEmail({ email }: { email: string }) {
  const address = useRef<HTMLAnchorElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [state, setState] = useState<"idle" | "copied" | "selected">("idle");

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      if (address.current) window.getSelection()?.selectAllChildren(address.current);
      setState("selected");
    }
    timer.current = window.setTimeout(() => setState("idle"), CONFIRM_MS);
  }

  return (
    <div className="flex flex-wrap items-center gap-x-s4 gap-y-s2">
      <a ref={address} href={`mailto:${email}`} className="text-link min-w-0 text-subheading wrap-anywhere">
        {email}
      </a>
      <Button variant="quiet" onClick={copy}>
        {state === "copied" ? (
          <Check aria-hidden="true" size={16} strokeWidth={1.5} />
        ) : (
          <Copy aria-hidden="true" size={16} strokeWidth={1.5} />
        )}
        {state === "copied" ? "Copied" : "Copy email"}
      </Button>
      <p aria-live="polite" className="sr-only">
        {state === "copied" ? "Email address copied" : state === "selected" ? "Email address selected" : ""}
      </p>
    </div>
  );
}
