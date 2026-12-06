"use client";

import { useEffect } from "react";

export type SaveResult<T = Record<string, unknown>> =
  | { ok: true; data: T }
  | { ok: false; message: string; fields: Record<string, string> };

/** Sends JSON to the admin API and turns the error envelope into a message plus field errors. */
export async function sendJson<T = Record<string, unknown>>(
  url: string,
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  body?: unknown,
): Promise<SaveResult<T>> {
  try {
    const response = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = (await response.json().catch(() => null)) as {
      data?: T;
      error?: { message?: string; fields?: Record<string, string>; details?: { reasons?: { message: string }[] } };
    } | null;
    if (response.ok && json?.data) return { ok: true, data: json.data };
    return {
      ok: false,
      message: json?.error?.message ?? "That did not work. Try again.",
      fields: json?.error?.fields ?? {},
    };
  } catch {
    return { ok: false, message: "Could not reach the server.", fields: {} };
  }
}

/** Warns before the tab is closed or reloaded with unsaved edits (NFR-062). */
export function useUnsavedGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
}
