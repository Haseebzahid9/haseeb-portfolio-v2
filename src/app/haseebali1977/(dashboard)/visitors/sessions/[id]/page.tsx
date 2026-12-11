import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { describeEvent } from "@/lib/analytics/describe";
import { formatDuration } from "@/lib/analytics/range";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { NotFoundError } from "@/server/errors";
import { sessionJourney } from "@/server/services/admin-analytics";

export const metadata = { title: "Session" };
export const instant = false;

const regions = new Intl.DisplayNames(["en"], { type: "region" });
const device = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" } as Record<string, string>;

/** One session: where it came from and every step in order (Addendum 02 section 7). */
export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const journey = await sessionJourney(getDb(), id).catch((error) => {
    if (error instanceof NotFoundError) notFound();
    throw error;
  });
  const { session, events } = journey;
  const started = session.startedAt.getTime();
  const facts: [string, string][] = [
    ["Started", `${session.startedAt.toISOString().slice(0, 16).replace("T", " ")} UTC`],
    ["Length", formatDuration(session.lastSeenAt.getTime() - started)],
    ["Pages viewed", String(session.pageViews)],
    ["Landing page", session.landingPath],
    ["Came from", session.referrerHost ?? "Direct or not known"],
    [
      "Campaign",
      [session.utmSource, session.utmMedium, session.utmCampaign].filter(Boolean).join(", ") || "None",
    ],
    ["Place", [session.city, session.country ? regions.of(session.country) : null].filter(Boolean).join(", ") || "Not known"],
    ["Device", `${device[session.device] ?? session.device}, ${session.os}, ${session.browser}`],
  ];

  return (
    <>
      <nav aria-label="Breadcrumb" className="text-small">
        <Link href="/haseebali1977/visitors" className="text-link">
          Visitors
        </Link>
      </nav>
      <h1 className="mt-s3 text-title">Session</h1>
      <dl className="mt-s5 grid max-w-3xl gap-x-s6 gap-y-s2 text-small sm:grid-cols-[max-content_1fr]">
        {facts.map(([term, value]) => (
          <div key={term} className="contents">
            <dt className="text-ink-2">{term}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="steps-heading" className="mt-s7 max-w-3xl">
        <h2 id="steps-heading" className="text-subheading">
          Steps in order
        </h2>
        {events.length ? (
          // vibe-ignore: the 1 px line of the timeline, not a stripe on a card
          <ol className="mt-s3 border-l border-rule">
            {events.map((event, index) => (
              <li key={index} className="relative grid gap-s1 py-s2 pl-s5 sm:grid-cols-[6rem_1fr]">
                <span aria-hidden="true" className="absolute top-s3 -left-1 size-s2 bg-accent" />
                <span className="tabular text-small text-ink-2">
                  {formatDuration(event.createdAt.getTime() - started)}
                </span>
                <span className="text-small">{describeEvent(event)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-s3 text-small text-ink-2">No events were stored for this session.</p>
        )}
      </section>
    </>
  );
}
