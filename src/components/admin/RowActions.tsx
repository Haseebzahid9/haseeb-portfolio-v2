"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "@/components/admin/Toaster";
import { Button } from "@/components/public/Button";

type Action = { label: string; url: string; method: "POST" | "PATCH" | "DELETE"; body?: unknown; confirm?: string; after?: string; variant?: "primary" | "outline" | "text" | "danger" };

/** A row of admin buttons that call the API, show its error message, and refresh the page (SEC-05 Origin is set by the browser). */
export function RowActions({ actions }: { actions: Action[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function run(action: Action) {
    if (action.confirm && !window.confirm(action.confirm)) return;
    setBusy(action.label);
    setError("");
    const response = await fetch(action.url, {
      method: action.method,
      headers: action.body ? { "Content-Type": "application/json" } : undefined,
      body: action.body ? JSON.stringify(action.body) : undefined,
    }).catch(() => null);
    setBusy(null);
    if (!response?.ok) {
      const body = (await response?.json().catch(() => null)) as {
        error?: { message?: string; details?: { reasons?: { message: string }[] } };
      } | null;
      const reasons = body?.error?.details?.reasons?.map((r) => r.message).join(" ");
      return setError([body?.error?.message ?? "That did not work.", reasons].filter(Boolean).join(" "));
    }
    toast(action.method === "DELETE" ? "Deleted." : "Done.");
    if (action.after) router.push(action.after);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-s2">
      <div className="flex flex-wrap gap-s2">
        {actions.map((action) => (
          <Button key={action.label} variant={action.variant ?? "outline"} loading={busy === action.label} onClick={() => run(action)}>
            {action.label}
          </Button>
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-small text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
