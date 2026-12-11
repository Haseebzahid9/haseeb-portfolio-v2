"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { sendJson } from "@/components/admin/api";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";

/** Creates a draft from a title, then opens its editor (FR-060). */
export function NewProjectForm() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="flex max-w-form items-end gap-s3"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const result = await sendJson<{ id: string }>("/api/v1/admin/projects", "POST", { title });
        setBusy(false);
        if (!result.ok) return setError(result.fields.title ?? result.message);
        router.push(`/haseebali1977/projects/${result.data.id}`);
      }}
    >
      <Field className="flex-1" label="New project title" value={title} error={error} onChange={(e) => setTitle(e.target.value)} />
      <Button type="submit" loading={busy}>
        Create draft
      </Button>
    </form>
  );
}
