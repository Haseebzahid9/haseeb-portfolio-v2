"use client";

import { useState } from "react";
import { sendJson } from "@/components/admin/api";
import { FormMessage } from "@/components/admin/FormControls";
import { Button } from "@/components/public/Button";
import type { ContentBlock } from "@/server/services/markdown";

/** Shows a section's Markdown as the public page will draw it. Typing again closes the preview. */
export function SectionPreview({ markdown, number }: { markdown: string; number: number }) {
  const [shown, setShown] = useState<{ of: string; blocks: ContentBlock[] } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const open = shown?.of === markdown;

  async function toggle() {
    setError("");
    if (open) return setShown(null);
    setBusy(true);
    const result = await sendJson<{ blocks: ContentBlock[] }>("/api/v1/admin/preview", "POST", { markdown });
    setBusy(false);
    if (!result.ok) return setError(result.message);
    setShown({ of: markdown, blocks: result.data.blocks });
  }

  return (
    <div className="flex flex-col gap-s3">
      <Button variant="outline" loading={busy} disabled={!markdown.trim()} aria-expanded={open} onClick={toggle} className="self-start">
        {open ? `Hide preview ${number}` : `Preview section ${number}`}
      </Button>
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
      {open ? (
        <div className="min-w-0 rounded-card border border-rule bg-surface p-s4">
          {shown.blocks.map((block, index) =>
            block.type === "media" ? (
              <p key={index} className="text-small text-ink-3">
                An uploaded image appears here.
              </p>
            ) : (
              // Sanitised on the server against an allow-list (SEC-09).
              <div key={index} className="prose-body overflow-x-auto" dangerouslySetInnerHTML={{ __html: block.html }} />
            ),
          )}
        </div>
      ) : null}
    </div>
  );
}
