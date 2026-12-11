import Link from "next/link";
import { Chip } from "@/components/ui/Cards";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { getEnv } from "@/server/env";
import { listExchanges, readAssistantSettings, RETENTION_DAYS } from "@/server/services/assistant";

export const metadata = { title: "Guide" };
export const instant = false;

/** The guide's state, its latest conversations and their feedback (Addendum 02 section 6). */
export default async function GuidePage() {
  await requireAdminPage();
  const db = getDb();
  const [settings, rows] = await Promise.all([readAssistantSettings(db), listExchanges(db)]);
  const hasKey = Boolean(getEnv().GEMINI_API_KEY);
  const state = !settings.enabled ? "Switched off." : hasKey ? "On." : "Switched on, but GEMINI_API_KEY is not set, so it cannot answer.";
  return (
    <>
      <h1 className="text-title">Guide</h1>
      <p className="mt-s2 text-small text-ink-2">
        {state} Up to {settings.dailyCap} questions a day.{" "}
        <Link href="/haseebali1977/settings/assistant" className="text-link">
          Change settings
        </Link>
      </p>
      <section aria-labelledby="log-heading" className="mt-s6 max-w-3xl">
        <h2 id="log-heading" className="text-subheading">
          Latest questions
        </h2>
        <p className="mt-s1 text-small text-ink-2">Kept for {RETENTION_DAYS} days. Times are in UTC.</p>
        {rows.length ? (
          <ul className="mt-s4 flex flex-col gap-s3">
            {rows.map((row) => (
              <li key={row.id} className="rounded-card border border-rule bg-surface p-s4 text-small shadow-card">
                <p className="font-medium wrap-break-word">{row.question}</p>
                <p className="mt-s2 whitespace-pre-line wrap-break-word text-ink-2">{row.answer || "No answer."}</p>
                <p className="tabular mt-s3 flex flex-wrap items-center gap-s2 text-ink-3">
                  <span>{row.createdAt.toISOString().slice(0, 16).replace("T", " ")}</span>
                  {row.errorCode ? <Chip className="border-transparent bg-note-wash text-note">Failed ({row.errorCode})</Chip> : null}
                  {row.refused ? <Chip>Not in the content</Chip> : null}
                  {row.feedback ? <Chip className="border-transparent bg-accent-wash text-accent-strong">{row.feedback === 1 ? "Marked helpful" : "Marked not helpful"}</Chip> : null}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-s3 text-small text-ink-2">Nobody has asked anything yet.</p>
        )}
      </section>
    </>
  );
}
