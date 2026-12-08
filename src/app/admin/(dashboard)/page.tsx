import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import { Envelope } from "@phosphor-icons/react/dist/ssr/Envelope";
import { Eye } from "@phosphor-icons/react/dist/ssr/Eye";
import { FolderSimple } from "@phosphor-icons/react/dist/ssr/FolderSimple";
import { Pulse } from "@phosphor-icons/react/dist/ssr/Pulse";
import { Users } from "@phosphor-icons/react/dist/ssr/Users";
import { DashboardMetric } from "@/components/admin/DashboardMetric";
import { LiveRefresh } from "@/components/admin/LiveRefresh";
import { DailyChart } from "@/components/admin/visitors/DailyChart";
import { ReportSkeleton } from "@/components/admin/visitors/ReportTable";
import { describeActivity } from "@/lib/activity";
import { describeEvent } from "@/lib/analytics/describe";
import { parseRange } from "@/lib/analytics/range";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { projects } from "@/server/db/schema";
import { listActivity } from "@/server/services/activity";
import {
  dailySeries,
  funnel,
  keyFigures,
  listSessions,
  liveNow,
  recentEvents,
  resumeDownloads,
} from "@/server/services/admin-analytics";
import { listMessages, unreadCount } from "@/server/services/admin-messages";
import { needsReview } from "@/server/services/admin-review";

export const metadata = { title: "Dashboard" };
export const instant = false;

const n = (value: number) => value.toLocaleString("en-GB");
const when = (date: Date) =>
  date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
const device: Record<string, string> = { mobile: "phone", tablet: "tablet", desktop: "computer" };
const regions = new Intl.DisplayNames(["en"], { type: "region" });

/** A block that rises in after the ones before it, with a skeleton while its data loads. */
function Block({ step, className, children }: { step: number; className?: string; children: ReactNode }) {
  return (
    <div
      className={`admin-enter min-w-0 rounded-admin-card border border-rule bg-surface p-s4 shadow-admin-card md:p-s5 ${className ?? ""}`}
      style={{ "--step": step } as CSSProperties}
    >
      <Suspense fallback={<ReportSkeleton rows={4} />}>{children}</Suspense>
    </div>
  );
}

/** Overview of real site data (FR-072, FR-079, FR-099). Checks access itself as well as the layout (SEC-02). */
export default async function DashboardPage() {
  await requireAdminPage();
  return (
    <>
      <LiveRefresh />
      <div className="flex flex-wrap items-baseline justify-between gap-s4">
        <div>
          <h1 className="text-title">Dashboard</h1>
          <p className="mt-s2 text-small text-ink-2">Your portfolio, at a glance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-s4">
          <p className="text-small text-ink-2">Times are in UTC. Figures refresh every 30 seconds.</p>
          <Link
            href="/admin/projects"
            className="inline-flex min-h-target items-center rounded-button bg-accent px-s4 font-medium text-on-accent hover:bg-accent-strong"
          >
            New project
          </Link>
        </div>
      </div>
      <div className="mt-s5">
        <Suspense fallback={<MetricsSkeleton />}>
          <Metrics />
        </Suspense>
      </div>
      <div className="mt-s4 grid grid-cols-1 gap-s4 xl:grid-cols-12">
        <Block step={0} className="xl:col-span-8">
          <Fortnight />
        </Block>
        <Block step={1} className="xl:col-span-4">
          <Funnel />
        </Block>
        <Block step={2} className="xl:col-span-7">
          <Feed />
        </Block>
        <Block step={3} className="xl:col-span-5">
          <Activity />
        </Block>
        <Block step={4} className="xl:col-span-4">
          <Messages />
        </Block>
        <Block step={5} className="xl:col-span-4">
          <Review />
        </Block>
        <Block step={6} className="xl:col-span-4">
          <Sessions />
        </Block>
      </div>
    </>
  );
}

function MetricsSkeleton() {
  return (
    <section
      aria-label="Loading site metrics"
      aria-busy="true"
      className="grid grid-cols-2 gap-s3 md:grid-cols-3 xl:grid-cols-6"
    >
      <p role="status" className="sr-only">
        Loading site metrics…
      </p>
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="rounded-admin-card border border-rule bg-surface p-s4 shadow-admin-card"
        >
          <div className="skeleton-pulse h-s4 w-s8 bg-sunken" />
          <div className="skeleton-pulse mt-s3 h-s6 w-s5 bg-sunken" />
          <div className="skeleton-pulse mt-s2 h-s4 w-s7 bg-sunken" />
        </div>
      ))}
    </section>
  );
}

async function Metrics() {
  const db = getDb();
  const now = new Date();
  const [week, live, unread, downloads] = await Promise.all([
    keyFigures(db, parseRange({ range: "7d" }, now)),
    liveNow(db),
    unreadCount(db),
    resumeDownloads(db, parseRange({ range: "30d" }, now)),
  ]);
  return (
    <section aria-label="Site overview metrics" className="grid grid-cols-2 gap-s3 md:grid-cols-3 xl:grid-cols-6">
      <DashboardMetric
        label="Visitors"
        value={n(week.current.visitors)}
        detail="Last 7 days"
        icon={<Users size={20} weight="regular" />}
      />
      <DashboardMetric
        label="Active sessions"
        value={n(live)}
        detail="Last 5 minutes"
        icon={<Pulse size={20} weight="regular" />}
      />
      <DashboardMetric
        label="Page views"
        value={n(week.current.pageViews)}
        detail="Last 7 days"
        icon={<Eye size={20} weight="regular" />}
      />
      <DashboardMetric
        label="Project opens"
        value={n(week.current.projectOpens)}
        detail="Last 7 days"
        icon={<FolderSimple size={20} weight="regular" />}
      />
      <DashboardMetric
        label="CV downloads"
        value={n(downloads)}
        detail={
          <>
            Last 30 days.{" "}
            <Link href="/admin/visitors" className="text-link">
              View report
            </Link>
          </>
        }
        icon={<DownloadSimple size={20} weight="regular" />}
      />
      <DashboardMetric
        label="Unread messages"
        value={n(unread)}
        detail="Waiting to be read"
        icon={<Envelope size={20} weight="regular" />}
      />
    </section>
  );
}

/** A UTC calendar-day interval ending after today, with the preceding interval of the same length. */
function lastDays(days: number) {
  const now = new Date();
  const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
  const from = new Date(to.getTime() - days * 86_400_000);
  return { from, to, previousFrom: new Date(from.getTime() - days * 86_400_000), days };
}

async function Fortnight() {
  const points = await dailySeries(getDb(), { ...parseRange({ range: "30d" }), ...lastDays(14) });
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-s3">
        <h2 id="fortnight-heading" className="text-subheading">
          Visitors, last 14 days
        </h2>
        <Link href="/admin/visitors" className="text-link text-small">
          Full report
        </Link>
      </div>
      <div className="mt-s5">
        <DailyChart points={points} labelledBy="fortnight-heading" />
      </div>
    </>
  );
}

async function Feed() {
  const events = await recentEvents(getDb());
  return (
    <section aria-labelledby="feed-heading">
      <h2 id="feed-heading" className="text-subheading">
        What visitors are doing
      </h2>
      {events.length ? (
        <ol className="mt-s3 divide-y divide-rule">
          {events.map((event, index) => (
            <li
              key={index}
              className="admin-enter flex flex-wrap items-baseline gap-x-s4 gap-y-s1 py-s2 text-small"
              style={{ "--step": index } as CSSProperties}
            >
              <span className="tabular shrink-0 text-ink-3">{when(event.createdAt)}</span>
              <Link href={`/admin/visitors/sessions/${event.sessionId}`} className="min-w-0 flex-1 hover:underline">
                {describeEvent(event)}
              </Link>
              <span className="text-ink-2">
                {[event.country ? regions.of(event.country) : null, device[event.device]].filter(Boolean).join(", ")}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-s3 text-small text-ink-2">No visits recorded yet.</p>
      )}
    </section>
  );
}

async function Funnel() {
  const steps = await funnel(getDb(), parseRange({ range: "30d" }));
  const landed = steps[0].sessions;
  return (
    <section aria-labelledby="funnel-heading">
      <h2 id="funnel-heading" className="text-subheading">
        From landing to contact, 30 days
      </h2>
      {landed ? (
        <ol className="mt-s4 flex flex-col gap-s4">
          {steps.map((step, index) => (
            <li key={step.step} className="text-small">
              <div className="flex justify-between gap-s4">
                <span>{step.step}</span>
                <span className="tabular text-ink-2">
                  {n(step.sessions)}, {Math.round((step.sessions / landed) * 100)}%
                </span>
              </div>
              <div aria-hidden="true" className="mt-s1 h-s3 bg-sunken">
                <div
                  className="admin-bar h-full bg-accent"
                  style={{ width: `${(step.sessions / landed) * 100}%`, "--step": index + 3 } as CSSProperties}
                />
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-s3 text-small text-ink-2">No visits in this period.</p>
      )}
    </section>
  );
}

function List({
  id,
  title,
  empty,
  action,
  items,
}: {
  id: string;
  title: string;
  empty: string;
  action?: ReactNode;
  items: { key: string; main: ReactNode; side: string }[];
}) {
  return (
    <section aria-labelledby={id}>
      <div className="flex flex-wrap items-baseline justify-between gap-s3">
        <h2 id={id} className="text-subheading">
          {title}
        </h2>
        {action}
      </div>
      {items.length ? (
        <ul className="mt-s3 divide-y divide-rule">
          {items.map((item) => (
            <li key={item.key} className="flex justify-between gap-s4 py-s2 text-small">
              <span className="min-w-0 wrap-break-word">{item.main}</span>
              <span className="tabular shrink-0 text-ink-3">{item.side}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-s3 text-small text-ink-2">{empty}</p>
      )}
    </section>
  );
}

async function Messages() {
  const rows = await listMessages(getDb(), "unread", 5);
  return (
    <List
      id="messages-heading"
      title="Unread messages"
      empty="No unread messages."
      items={rows.map((m) => ({
        key: m.id,
        main: (
          <Link href={`/admin/messages/${m.id}`} className="text-link">
            {m.name}
          </Link>
        ),
        side: when(m.createdAt),
      }))}
    />
  );
}

async function Sessions() {
  const { rows } = await listSessions(getDb(), parseRange({ range: "7d" }));
  return (
    <List
      id="sessions-heading"
      title="Latest sessions"
      empty="No visits in the last 7 days."
      action={
        <Link href="/admin/visitors" className="text-link text-small">
          All visitors
        </Link>
      }
      items={rows.slice(0, 5).map((s) => ({
        key: s.id,
        main: (
          <Link href={`/admin/visitors/sessions/${s.id}`} className="text-link">
            {[s.landingPath, s.country ? regions.of(s.country) : null, device[s.device]].filter(Boolean).join(", ")}
          </Link>
        ),
        side: when(s.startedAt),
      }))}
    />
  );
}

async function Activity() {
  const rows = await listActivity(getDb(), 10);
  return (
    <List
      id="activity-heading"
      title="Your recent changes"
      empty="Nothing recorded yet."
      action={
        <Link href="/admin/activity" className="text-link text-small">
          All activity
        </Link>
      }
      items={rows.map((row) => ({
        key: row.id,
        main: describeActivity(row.action, row.target),
        side: when(row.createdAt),
      }))}
    />
  );
}

async function Review() {
  const db = getDb();
  const [areas, drafts] = await Promise.all([
    needsReview(db),
    db
      .select({ id: projects.id, title: projects.title })
      .from(projects)
      .where(eq(projects.publication, "draft"))
      .orderBy(desc(projects.updatedAt))
      .limit(5),
  ]);
  return (
    <>
      <List
        id="review-heading"
        title="Needs your review"
        empty="Everything has been reviewed."
        action={
          <Link href="/admin/review" className="text-link text-small">
            Review items
          </Link>
        }
        items={areas.map((area) => ({
          key: area.label,
          main: (
            <Link href={area.href} className="text-link">
              {area.label}
            </Link>
          ),
          side: n(area.count),
        }))}
      />
      {drafts.length ? (
        <p className="mt-s4 text-small text-ink-2">Unpublished drafts: {drafts.map((d) => d.title).join(", ")}</p>
      ) : null}
    </>
  );
}
