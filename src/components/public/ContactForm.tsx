"use client";

// vibe-ignore: Check confirms that the message was sent
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/public/Button";
import { Field, TextareaField } from "@/components/public/Field";
import { track } from "@/lib/analytics/client";

type Values = { name: string; email: string; enquiryType: string; company: string; message: string; website: string };
type Errors = Partial<Record<keyof Values, string>>;

const empty: Values = { name: "", email: "", enquiryType: "", company: "", message: "", website: "" };
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: { sitekey: string; callback: (token: string) => void }) => string;
      reset: (id?: string) => void;
    };
  }
}

/** Fields in page order, so focus can go to the first invalid one (FR-032). */
const order: (keyof Values)[] = ["name", "email", "message"];

// Fetched when the form is first used, so pages with a form do not carry the validator on load (NFR-004).
const loadSchema = () => import("@/lib/schemas/contact");

async function validate(values: Values): Promise<Errors> {
  const result = (await loadSchema()).contactSchema.safeParse(values);
  if (result.success) return {};
  const errors: Errors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof Values;
    if (!(key in errors)) errors[key] = issue.message;
  }
  return errors;
}

/** The contact form (FR-031 to FR-040). The server validates again with the same schema. */
export function ContactForm({
  email,
  replyTimeText,
  headingLevel: Heading = "h2",
}: {
  email?: string;
  replyTimeText?: string;
  /** One level below the section heading, so the page outline stays in order. */
  headingLevel?: "h2" | "h3";
}) {
  const form = useRef<HTMLFormElement>(null);
  const widget = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const successHeading = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState<Values>(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [submitted, setSubmitted] = useState(false);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!siteKey || !widget.current) return;
    const mount = () => {
      if (window.turnstile && widget.current && widgetId.current === undefined) {
        widgetId.current = window.turnstile.render(widget.current, { sitekey: siteKey, callback: setToken });
      }
    };
    if (window.turnstile) return mount();
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.onload = mount;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (status === "sent") successHeading.current?.focus();
  }, [status]);

  function set(key: keyof Values, value: string) {
    const next = { ...values, [key]: value };
    setValues(next);
    if (submitted) void validate(next).then(setErrors);
  }

  function focusFirst(found: Errors) {
    const first = order.find((key) => found[key]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    // If the validator cannot be fetched, the server still checks the message.
    const found = await validate(values).catch((): Errors => ({}));
    setErrors(found);
    if (Object.keys(found).length) return focusFirst(found);
    setStatus("sending");
    setProblem("");
    try {
      const response = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken: token || undefined }),
      });
      if (response.ok) {
        track({ name: "contact_submit" });
        return setStatus("sent");
      }
      const body = (await response.json().catch(() => null)) as {
        error?: { message?: string; fields?: Errors };
      } | null;
      if (response.status === 422 && body?.error?.fields) {
        setErrors(body.error.fields);
        setStatus("idle");
        return focusFirst(body.error.fields);
      }
      setProblem(body?.error?.message ?? "The message could not be sent.");
      setStatus("failed");
    } catch {
      setProblem("The message could not be sent. Check your connection.");
      setStatus("failed");
    } finally {
      if (widgetId.current !== undefined) window.turnstile?.reset(widgetId.current);
      setToken("");
    }
  }

  if (status === "sent") {
    return (
      <div className="contact-rise flex flex-col items-center gap-s4 py-s6 text-center" role="status">
        <span aria-hidden="true" className="pop inline-grid size-target place-items-center rounded-chip bg-success-wash text-success">
          {/* vibe-ignore: Check confirms that the message was sent */}
          <Check size={20} />
        </span>
        <Heading ref={successHeading} tabIndex={-1} className="text-heading outline-none">
          Thanks, message received
        </Heading>
        <p className="text-body text-ink-2">{replyTimeText ?? "Thank you. I will reply as soon as I can."}</p>
        <div>
          <Button
            variant="outline"
            onClick={() => {
              setValues(empty);
              setSubmitted(false);
              setErrors({});
              setStatus("idle");
            }}
          >
            Send another message
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} onFocus={() => void loadSchema()} noValidate className="flex flex-col gap-s5" aria-labelledby="contact-form-title">
      <Heading id="contact-form-title" className="text-heading text-center">
        Send a message
      </Heading>
      <Field
        label="Name"
        name="name"
        placeholder="Your name"
        autoComplete="name"
        required
        value={values.name}
        error={errors.name}
        onChange={(e) => set("name", e.target.value)}
      />
      <Field
        label="Email"
        name="email"
        placeholder="you@company.com"
        type="email"
        autoComplete="email"
        required
        value={values.email}
        error={errors.email}
        onChange={(e) => set("email", e.target.value)}
      />
      <TextareaField
        label="Message"
        name="message"
        placeholder="Tell me about your project or role..."
        required
        value={values.message}
        error={errors.message}
        onChange={(e) => set("message", e.target.value)}
      />
      {/* Honeypot (FR-035): hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={values.website}
            onChange={(e) => set("website", e.target.value)}
          />
        </label>
      </div>
      {siteKey ? <div ref={widget} /> : null}
      {status === "failed" ? (
        <p role="alert" className="text-small text-danger">
          {problem}
          {email ? (
            <>
              {" "}
              You can email me directly at{" "}
              <a href={`mailto:${email}`} className="text-link">
                {email}
              </a>
              .
            </>
          ) : null}
        </p>
      ) : null}
      <Button type="submit" pill loading={status === "sending"} className="w-full">
        {status === "sending" ? "Sending" : "Send message"}
      </Button>
    </form>
  );
}
