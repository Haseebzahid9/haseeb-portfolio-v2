"use client";

// vibe-ignore: Check confirms the copy action, which the check-icon rule allows
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { Copy } from "@phosphor-icons/react/dist/ssr/Copy";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/public/Button";
import { Icon } from "@/components/ui/Icon";

const CONFIRM_MS = 2000;

/** Public email with copy-to-clipboard (FR-009, FR-010). Without the Clipboard API the address is selected. */
export function CopyEmail({ email, tone = "default", short = false }: { email: string; tone?: "default" | "on-navy"; short?: boolean }) {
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
    <div className={short ? "flex flex-wrap items-center gap-x-s3 gap-y-0" : "flex flex-wrap items-center gap-x-s4 gap-y-s2"}>
      <a ref={address} href={`mailto:${email}`} className={
          tone === "on-navy"
            ? "inline-flex min-h-target min-w-0 items-center text-subheading text-teal-on-navy underline underline-offset-4 wrap-anywhere hover:text-on-navy"
            : short
              ? "text-link inline-flex min-h-target min-w-0 items-center text-body font-medium wrap-anywhere"
              : "text-link inline-flex min-h-target min-w-0 items-center text-subheading wrap-anywhere"
        }
      >
        {email}
      </a>
      <Button variant="text" tone={tone} onClick={copy}>
        {/* vibe-ignore: Check confirms the copy action, which the check-icon rule allows */}
        <Icon icon={state === "copied" ? Check : Copy} size="inline" className={state === "copied" ? "pop" : undefined} />
        {state === "copied" ? "Copied" : short ? "Copy" : "Copy email"}
        {short ? <span className="sr-only"> email address</span> : null}
      </Button>
      <p aria-live="polite" className="sr-only">
        {state === "copied" ? "Email address copied" : state === "selected" ? "Email address selected" : ""}
      </p>
    </div>
  );
}
