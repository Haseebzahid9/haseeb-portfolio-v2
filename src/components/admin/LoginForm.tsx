"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { Eye } from "@phosphor-icons/react/dist/ssr/Eye";
import { EyeClosed } from "@phosphor-icons/react/dist/ssr/EyeClosed";
import { LockSimple } from "@phosphor-icons/react/dist/ssr/LockSimple";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";
import { Icon } from "@/components/ui/Icon";
import { loginSchema } from "@/lib/schemas/auth";

type Errors = { email?: string; password?: string; form?: string };
const loginInputClass = "admin-login-input focus:admin-login-input-focus aria-invalid:border-danger";

/** Email and password sign-in (FR-051). Errors are inline; failures show one generic message (FR-054). */
export function LoginForm({ next, forbidden }: { next?: string; forbidden?: boolean }) {
  const [errors, setErrors] = useState<Errors>(forbidden ? { form: "This account does not have access." } : {});
  const [busy, setBusy] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);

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
        window.location.assign(body?.data?.next ?? "/haseebali1977");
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
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-s4">
      {errors.form ? (
        <p role="alert" className="text-small text-danger">
          {errors.form}
        </p>
      ) : null}
      <Field
        label="Email"
        name="email"
        type="email"
        placeholder="Enter your email address"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        error={errors.email}
        className="admin-login-field"
        inputClassName={loginInputClass}
        startAdornment={<Icon icon={EnvelopeSimple} />}
      />
      <Field
        label="Password"
        name="password"
        type={passwordVisible ? "text" : "password"}
        placeholder="Enter your password"
        autoComplete="current-password"
        required
        error={errors.password}
        className="admin-login-field"
        inputClassName={loginInputClass}
        startAdornment={<Icon icon={LockSimple} />}
        endAdornment={
          <button
            type="button"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            aria-pressed={passwordVisible}
            onClick={() => setPasswordVisible((visible) => !visible)}
            className="admin-login-password-pill admin-login-password-toggle inline-flex min-h-target min-w-target items-center justify-center rounded-control text-ink-2 hover:text-accent"
          >
            <Icon icon={passwordVisible ? EyeClosed : Eye} />
          </button>
        }
      />
      <Button type="submit" loading={busy} className="admin-login-submit admin-login-submit-pill mt-s2 w-full">
        <span>{busy ? "Signing in…" : "Sign In"}</span>
        {!busy ? <Icon icon={ArrowRight} className="admin-login-submit-arrow" /> : null}
      </Button>
    </form>
  );
}
