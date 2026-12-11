import "server-only";
import { enquiryLabels } from "@/lib/schemas/contact";
import type { ContactInput } from "@/lib/schemas/contact";

/**
 * Sends the owner a plain-text notification through the Resend API (FR-036). Reply-to is the sender, so replying
 * answers the visitor. Returns an error code on failure and never throws, because a failed email must not fail
 * the visitor's submission (FR-037).
 */
export async function sendNotification(options: {
  apiKey: string | undefined;
  from: string | undefined;
  to: string | null;
  siteUrl: string;
  message: ContactInput;
  id: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const { apiKey, from, to, siteUrl, message, id } = options;
  if (!apiKey || !from || !to) return { ok: false, error: "not_configured" };
  const type = message.enquiryType ? enquiryLabels[message.enquiryType] : "Not stated";
  const text = [
    `Name: ${message.name}`,
    `Email: ${message.email}`,
    `Type: ${type}`,
    `Company: ${message.company || "Not stated"}`,
    "",
    message.message,
    "",
    `Open in admin: ${siteUrl}/haseebali1977/messages/${id}`,
  ].join("\n");
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: message.email,
        subject: `New message from ${message.name.replace(/[\r\n]+/g, " ")}`,
        text,
      }),
      signal: AbortSignal.timeout(5000),
    });
    return response.ok ? { ok: true } : { ok: false, error: `resend_${response.status}` };
  } catch {
    return { ok: false, error: "resend_unreachable" };
  }
}
