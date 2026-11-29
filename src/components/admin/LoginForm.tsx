"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";
import { loginSchema } from "@/lib/schemas/auth";

type Errors = { email?: string; password?: string; form?: string };

/** Email and password sign-in (FR-051). Errors are inline; failures show one generic message (FR-054). */
export function LoginForm({ next, forbidden }: { next?: string; forbidden?: boolean }) {
  const [errors, setErrors] = useState<Errors>(forbidden ? { form: "This account does not have access." } : {});
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = loginSchema.safeParse({
      email: String(data.get("email") ?? ""),
      password: String(data.get("password") ?? ""),
      next,
    });
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] === "password" ? "password" : "email";
        next[key] ??= issue.message;
      }
      setErrors(next);
      form.querySelector<HTMLInputElement>(next.email ? "[name=email]" : "[name=password]")?.focus();
      return;
    }

    setBusy(true);
    setErrors({});
    try {
      const response = await fetch("/api/v1/admin/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = await response.json().catch(() => null);
      if (response.ok) {
        window.location.assign(body?.data?.next ?? "/admin");
        return;
      }
      const message =
        response.status === 429
          ? "Too many attempts. Try again in a few minutes."
          : (body?.error?.message ?? "Something went wrong. Try again.");
      setErrors({ form: message });
    } catch {
      setErrors({ form: "The request did not reach the server. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-s5">
      {errors.form ? (
        <p role="alert" className="text-small text-danger">
          {errors.form}
        </p>
      ) : null}
      <Field label="Email" name="email" type="email" autoComplete="username" required error={errors.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={errors.password}
      />
      <Button type="submit" loading={busy} className="self-start">
        {busy ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
