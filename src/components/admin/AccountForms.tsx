"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { sendJson } from "@/components/admin/api";
import { FileDrop } from "@/components/admin/FileDrop";
import { FormMessage } from "@/components/admin/FormControls";
import { uploadFile } from "@/components/admin/MediaManager";
import { PhotoCropper } from "@/components/admin/PhotoCropper";
import { Button } from "@/components/public/Button";
import { Field } from "@/components/public/Field";
import { passwordChangeSchema, PASSWORD_MIN } from "@/lib/schemas/account";

const card = "flex flex-col items-start gap-s4 rounded-card border border-rule bg-surface p-s5 shadow-card";
type Message = { tone: "error" | "ok"; text: string } | null;

export function AvatarForm({ url, custom }: { url: string; custom: boolean }) {
  const router = useRouter();
  const [source, setSource] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [round, setRound] = useState(0);

  const done = (text: string) => {
    setSource(null);
    setRound((n) => n + 1);
    setMessage({ tone: "ok", text });
    router.refresh();
  };

  async function save(file: File) {
    setBusy(true);
    setMessage(null);
    const sent = await uploadFile(file, "project-media");
    if (!sent.ok) {
      setBusy(false);
      return setMessage({ tone: "error", text: sent.message });
    }
    const result = await sendJson("/api/v1/admin/account/avatar", "POST", { stagingPath: sent.stagingPath });
    setBusy(false);
    if (!result.ok) return setMessage({ tone: "error", text: result.message });
    done("Profile photo changed.");
  }

  async function adjust() {
    setMessage(null);
    const response = await fetch(url).catch(() => null);
    if (!response?.ok) return setMessage({ tone: "error", text: "The current photo could not be loaded." });
    setSource(await response.blob());
  }

  async function remove() {
    if (!window.confirm("Go back to the default photo?")) return;
    setBusy(true);
    const result = await sendJson("/api/v1/admin/account/avatar", "DELETE");
    setBusy(false);
    if (!result.ok) return setMessage({ tone: "error", text: result.message });
    done("Using the default photo.");
  }

  return (
    <section aria-labelledby="photo-heading" className={card}>
      <h2 id="photo-heading" className="text-subheading">
        Profile photo
      </h2>
      {source ? (
        <PhotoCropper source={source} busy={busy} onSave={(file) => void save(file)} onCancel={() => setSource(null)} />
      ) : (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- the owner's own small photo */}
          <img src={url} alt="Your current profile photo" width={128} height={128} className="size-32 rounded-chip border-2 border-accent object-cover" />
          <p className="text-small text-ink-2">Shown in the top corner of the admin. Choose a photo, then position it.</p>
          <div className="flex flex-wrap gap-s3">
            <Button variant="outline" onClick={() => void adjust()}>
              Adjust current photo
            </Button>
            {custom ? (
              <Button variant="text" loading={busy} onClick={() => void remove()}>
                Remove
              </Button>
            ) : null}
          </div>
          <FileDrop key={round} id="avatar-file" accept="image/jpeg,image/png,image/webp,image/avif" hint="JPEG, PNG, WebP or AVIF" onFile={(file) => (setMessage(null), setSource(file))} />
        </>
      )}
      {message ? <FormMessage tone={message.tone}>{message.text}</FormMessage> : null}
    </section>
  );
}
const empty = { currentPassword: "", code: "", newPassword: "", confirmPassword: "" };

export function PasswordForm({ email }: { email: string }) {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<"password" | "code" | "done">("password");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const set = (key: keyof typeof empty) => (event: { target: { value: string } }) => setValues((v) => ({ ...v, [key]: event.target.value }));

  async function send(event?: FormEvent) {
    event?.preventDefault();
    if (!values.currentPassword) return setErrors({ currentPassword: "Enter your current password." });
    setBusy(true);
    setErrors({});
    setMessage(null);
    const result = await sendJson("/api/v1/admin/account/code", "POST", { currentPassword: values.currentPassword });
    setBusy(false);
    if (!result.ok) {
      setErrors(result.fields);
      return setMessage({ tone: "error", text: result.message });
    }
    setStep("code");
    setMessage({ tone: "ok", text: `A 6-digit code was emailed to ${email}.` });
  }

  async function change(event: FormEvent) {
    event.preventDefault();
    const parsed = passwordChangeSchema.safeParse(values);
    if (!parsed.success) {
      return setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
    }
    setBusy(true);
    setErrors({});
    setMessage(null);
    const result = await sendJson("/api/v1/admin/account/password", "POST", parsed.data);
    setBusy(false);
    if (!result.ok) {
      setErrors(result.fields);
      return setMessage({ tone: "error", text: result.message });
    }
    setValues(empty);
    setStep("done");
    setMessage({ tone: "ok", text: "Password changed. Other signed-in sessions were signed out." });
  }

  return (
    <section aria-labelledby="password-heading" className={card}>
      <h2 id="password-heading" className="text-subheading">
        Password
      </h2>
      <p className="text-small text-ink-2">Changing it needs your current password and a code sent to your email.</p>
      <ol aria-label="Steps" className="flex flex-wrap gap-s2 text-label">
        {["Current password", "Emailed code", "Done"].map((label, i) => {
          const at = ["password", "code", "done"].indexOf(step);
          return (
            <li key={label} aria-current={i === at ? "step" : undefined} className={`inline-flex items-center gap-s2 rounded-chip border px-s3 py-s1 ${i <= at ? "border-accent bg-accent-wash text-accent-strong" : "border-rule text-ink-3"}`}>
              <span className="font-mono">{i + 1}</span>
              {label}
            </li>
          );
        })}
      </ol>
      {step === "password" ? (
        <form onSubmit={send} noValidate className="flex w-full flex-col items-start gap-s4">
          <Field label="Current password" type="password" autoComplete="current-password" required className="w-full" value={values.currentPassword} error={errors.currentPassword} onChange={set("currentPassword")} />
          <Button type="submit" loading={busy}>
            Email me a code
          </Button>
        </form>
      ) : step === "code" ? (
        <form onSubmit={change} noValidate className="flex w-full flex-col items-start gap-s4">
          <Field label="Code from the email" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required className="w-full" value={values.code} error={errors.code} onChange={set("code")} />
          <Field label="New password" type="password" autoComplete="new-password" hint={`At least ${PASSWORD_MIN} characters. A password manager helps.`} required className="w-full" value={values.newPassword} error={errors.newPassword} onChange={set("newPassword")} />
          <Field label="New password again" type="password" autoComplete="new-password" required className="w-full" value={values.confirmPassword} error={errors.confirmPassword} onChange={set("confirmPassword")} />
          <div className="flex flex-wrap gap-s3">
            <Button type="submit" loading={busy}>
              Change password
            </Button>
            <Button variant="text" onClick={() => void send()}>
              Send a new code
            </Button>
          </div>
        </form>
      ) : (
        <Button variant="outline" onClick={() => setStep("password")}>
          Change it again
        </Button>
      )}
      {message ? <FormMessage tone={message.tone}>{message.text}</FormMessage> : null}
    </section>
  );
}
