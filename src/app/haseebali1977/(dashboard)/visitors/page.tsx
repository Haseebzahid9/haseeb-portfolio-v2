import { DownloadSimple } from "@phosphor-icons/react/dist/ssr/DownloadSimple";
import Link from "next/link";
import { Suspense } from "react";
import { DailyChart } from "@/components/admin/visitors/DailyChart";
import { FilterPills } from "@/components/admin/FilterPills";
import { ReportSkeleton, ReportTable } from "@/components/admin/visitors/ReportTable";
import { Skeleton } from "@/components/ui/Skeleton";
import { change, dayKey, formatDuration, parseRange, presets, rangeQuery, type Range } from "@/lib/analytics/range";
import { cn } from "@/lib/cn";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { analyticsSessions } from "@/server/db/schema";
import {
  campaigns,
  cities,
  dailySeries,
  funnel,
  keyFigures,
  listSessions,
  liveNow,
  projectStats,
  sessionsBy,
  SESSIONS_PER_PAGE,
  topPages,
  type Figures,
} from "@/server/services/admin-analytics";

export const metadata = { title: "Visitors" };
export const instant = false;

type Params = { range?: string; from?: string; to?: string; page?: string };

const n = (value: number) => value.toLocaleString("en-GB");
const pct = (part: number, whole: number) => (whole ? `${Math.round((part / whole) * 100)}%` : "None");
const regions = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (code: string | null) => {
  if (!code) return "Unknown";
  try {
    return regions.of(code) ?? code;
  } catch {
    return code;
  }
};
const dateTime = (date: Date) =>
  date.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

/** Visitors report (Addendum 02 section 7). Checks access itself as well as the layout (SEC-02). */
export default async function VisitorsPage({ searchParams }: { searchParams: Promise<Params> }) {
  await requireAdminPage();
  const params = await searchParams;
  const range = parseRange(params);
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const query = rangeQuery(range);

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-s4">
        <h1 className="text-title">Visitors</h1>
        <Suspense fallback={<Skeleton className="h-s4 w-32" />}>
          <LiveNow />
        </Suspense>
      </div>
      <p className="mt-s2 max-w-reading text-small text-ink-2">
        {range.label}. Days are in UTC. Visits from bots, browsers that ask not to be tracked and your own signed-in
        visits are not counted.
      </p>

      <div className="mt-s5 flex flex-wrap items-end gap-x-s6 gap-y-s4">
        <FilterPills label="Period" items={presets.map((preset) => ({ href: `/haseebali1977/visitors?range=${preset.key}`, label: preset.label, active: preset.key === range.key }))} />
        <form action="/haseebali1977/visitors" className="flex flex-wrap items-end gap-s3 text-small">
          <label className="flex flex-col gap-s1">
            From
            <input
              type="date"
              name="from"
              required
              defaultValue={dayKey(range.from)}
              className="min-h-target rounded-button border border-control bg-surface px-s2 text-ink"
            />
          </label>
          <label className="flex flex-col gap-s1">
            To
            <input
              type="date"
              name="to"
              required
              defaultValue={dayKey(new Date(range.to.getTime() - 1))}
              className="min-h-target rounded-button border border-control bg-surface px-s2 text-ink"
            />
          </label>
          <button
            type="submit"
            className="min-h-target rounded-button border border-control px-s4 font-medium text-ink hover:border-ink"
          >
            Show period
          </button>
        </form>
        <p className="flex flex-wrap gap-s3 text-small">
          <a href={`/api/v1/admin/analytics/export?kind=sessions&${query}`} className="inline-flex min-h-target items-center gap-s2 rounded-button border border-control bg-surface px-s4 font-medium transition-[border-color,color,transform] duration-(--dur-press) hover:border-accent hover:text-accent-strong active:scale-[0.97]" download>
            <DownloadSimple size={16} aria-hidden="true" />
            Sessions as CSV
          </a>
          <a href={`/api/v1/admin/analytics/export?kind=events&${query}`} className="inline-flex min-h-target items-center gap-s2 rounded-button border border-control bg-surface px-s4 font-medium transition-[border-color,color,transform] duration-(--dur-press) hover:border-accent hover:text-accent-strong active:scale-[0.97]" download>
            <DownloadSimple size={16} aria-hidden="true" />
            Events as CSV
          </a>
        </p>
      </div>

      <div className="mt-s7 grid grid-cols-1 gap-s8">
        <div className="grid grid-cols-1 gap-s7 xl:grid-cols-2">
          <Suspense fallback={<ReportSkeleton rows={9} />}>
            <KeyFigures range={range} />
          </Suspense>
          <Suspense fallback={<ReportSkeleton rows={4} />}>
            <Funnel range={range} />
          </Suspense>
        </div>
        <Suspense fallback={<ReportSkeleton rows={8} />}>
          <Daily range={range} />
        </Suspense>
        <div className="grid grid-cols-1 gap-s7 xl:grid-cols-2">
          <Suspense fallback={<ReportSkeleton />}>
            <Pages range={range} />
          </Suspense>
          <Suspense fallback={<ReportSkeleton />}>
            <Projects range={range} />
          </Suspense>
          <Suspense fallback={<ReportSkeleton />}>
            <Sources range={range} />
          </Suspense>
          <Suspense fallback={<ReportSkeleton />}>
            <Places range={range} />
          </Suspense>
        </div>
        <Suspense fallback={<ReportSkeleton />}>
          <Technology range={range} />
        </Suspense>
        <Suspense fallback={<ReportSkeleton rows={10} />}>
          <Sessions range={range} page={page} query={query} />
        </Suspense>
      </div>
    </>
  );
}

async function LiveNow() {
  const live = await liveNow(getDb());
  return (
    <p className="tabular text-small text-ink-2">
      {live === 1 ? "1 session" : `${n(live)} sessions`} active in the last 5 minutes
    </p>
  );
}

const figureRows: { label: string; read: (f: Figures) => number | null; show?: (value: number | null) => string }[] = [
  { label: "Visitors", read: (f) => f.visitors },
  { label: "Sessions", read: (f) => f.sessions },
  { label: "Page views", read: (f) => f.pageViews },
  { label: "Average session length", read: (f) => f.avgSessionMs, show: formatDuration },
  { label: "Single-page sessions", read: (f) => f.singlePageSessions },
  { label: "Projects opened", read: (f) => f.projectOpens },
  { label: "CV views", read: (f) => f.cvViews },
  { label: "CV downloads", read: (f) => f.cvDownloads },
  { label: "Messages sent", read: (f) => f.messages },
  { label: "Guide questions", read: (f) => f.guideQuestions },
];

async function KeyFigures({ range }: { range: Range }) {
  const { current, previous } = await keyFigures(getDb(), range);
  return (
    <ReportTable
      id="figures-heading"
      title="Key figures"
      note={`Change compared with the ${range.days} days before.`}
      columns={[{ label: "Measure" }, { label: "This period", numeric: true }, { label: "Before", numeric: true }, { label: "Change", numeric: true }]}
      rows={figureRows.map(({ label, read, show }) => {
        const now = read(current);
        const before = read(previous);
        const format = show ?? ((value: number | null) => n(value ?? 0));
        return [label, format(now), format(before), change(now ?? 0, before ?? 0) ?? "New"];
      })}
    />
  );
}

async function Funnel({ range }: { range: Range }) {
  const steps = await funnel(getDb(), range);
  const landed = steps[0].sessions;
  return (
    <ReportTable
      id="funnel-heading"
      title="From landing to contact"
      note="Sessions that reached each step and every step before it."
      columns={[{ label: "Step" }, { label: "Sessions", numeric: true }, { label: "Of landed", numeric: true }]}
      rows={landed ? steps.map((s) => [s.step, n(s.sessions), pct(s.sessions, landed)]) : []}
    />
  );
}

async function Daily({ range }: { range: Range }) {
  const points = await dailySeries(getDb(), range);
  const total = points.reduce((sum, p) => sum + p.visitors, 0);
  return (
    <section aria-labelledby="daily-heading">
      <h2 id="daily-heading" className="text-subheading">
        Visitors per day
      </h2>
      {total ? (
        <>
          <div className="mt-s4">
            <DailyChart points={points} labelledBy="daily-heading" />
          </div>
          <details className="mt-s4 text-small">
            <summary className="cursor-pointer text-link">Show as a table</summary>
            <div className="mt-s3 max-h-96 overflow-y-auto">
              <ReportTable
                id="daily-table-heading"
                title="Visitors and page views per day"
                columns={[{ label: "Day" }, { label: "Visitors", numeric: true }, { label: "Page views", numeric: true }]}
                rows={points.map((p) => [p.day, n(p.visitors), n(p.pageViews)])}
              />
            </div>
          </details>
        </>
      ) : (
        <p className="mt-s3 text-small text-ink-2">No visits in this period.</p>
      )}
    </section>
  );
}

async function Pages({ range }: { range: Range }) {
  const rows = await topPages(getDb(), range);
  return (
    <ReportTable
      id="pages-heading"
      title="Top pages"
      columns={[{ label: "Page" }, { label: "Views", numeric: true }, { label: "Sessions", numeric: true }, { label: "Average time", numeric: true }]}
      rows={rows.map((r) => [r.path, n(r.views), n(r.sessions), r.avgMs === null ? "None" : formatDuration(r.avgMs)])}
    />
  );
}

async function Projects({ range }: { range: Range }) {
  const rows = await projectStats(getDb(), range);
  return (
    <ReportTable
      id="projects-heading"
      title="Projects"
      note="Opens and time in the project sheet, and visits straight to the project page."
      columns={[
        { label: "Project" },
        { label: "Sheet opens", numeric: true },
        { label: "Average time", numeric: true },
        { label: "Average scroll", numeric: true },
        { label: "Page visits", numeric: true },
      ]}
      rows={rows.map((r) => [
        r.project,
        n(r.opens),
        formatDuration(r.avgMs),
        r.avgScroll === null ? "None" : `${r.avgScroll}%`,
        n(r.pageViews),
      ])}
    />
  );
}

async function Sources({ range }: { range: Range }) {
  const db = getDb();
  const [referrers, tags] = await Promise.all([
    sessionsBy(db, range, analyticsSessions.referrerHost),
    campaigns(db, range),
  ]);
  return (
    <div className="grid min-w-0 grid-cols-1 gap-s6">
      <ReportTable
        id="referrers-heading"
        title="Where visitors came from"
        columns={[{ label: "Site" }, { label: "Sessions", numeric: true }]}
        rows={referrers.map((r) => [r.key || "Direct or not known", n(r.sessions)])}
      />
      <ReportTable
        id="campaigns-heading"
        title="Campaign tags"
        note="Links with utm_source, utm_medium or utm_campaign."
        columns={[{ label: "Source" }, { label: "Medium" }, { label: "Campaign" }, { label: "Sessions", numeric: true }]}
        rows={tags.map((t) => [t.source ?? "None", t.medium ?? "None", t.campaign ?? "None", n(t.sessions)])}
        empty="No tagged links were used in this period."
      />
    </div>
  );
}

async function Places({ range }: { range: Range }) {
  const db = getDb();
  const [countries, cityRows] = await Promise.all([sessionsBy(db, range, analyticsSessions.country), cities(db, range)]);
  return (
    <div className="grid min-w-0 grid-cols-1 gap-s6">
      <ReportTable
        id="countries-heading"
        title="Countries"
        columns={[{ label: "Country" }, { label: "Sessions", numeric: true }]}
        rows={countries.map((c) => [countryName(c.key || null), n(c.sessions)])}
      />
      <ReportTable
        id="cities-heading"
        title="Cities"
        columns={[{ label: "City" }, { label: "Country" }, { label: "Sessions", numeric: true }]}
        rows={cityRows.map((c) => [c.city, countryName(c.country), n(c.sessions)])}
      />
    </div>
  );
}

async function Technology({ range }: { range: Range }) {
  const db = getDb();
  const [devices, systems, browsers] = await Promise.all([
    sessionsBy(db, range, analyticsSessions.device),
    sessionsBy(db, range, analyticsSessions.os),
    sessionsBy(db, range, analyticsSessions.browser),
  ]);
  const device = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" } as Record<string, string>;
  const table = (id: string, title: string, rows: { key: string; sessions: number }[], label = (k: string) => k) => (
    <ReportTable
      id={id}
      title={title}
      columns={[{ label: title }, { label: "Sessions", numeric: true }]}
      rows={rows.map((r) => [label(r.key), n(r.sessions)])}
    />
  );
  return (
    <div className="grid grid-cols-1 gap-s7 md:grid-cols-3">
      {table("devices-heading", "Devices", devices, (k) => device[k] ?? k)}
      {table("systems-heading", "Systems", systems)}
      {table("browsers-heading", "Browsers", browsers)}
    </div>
  );
}

async function Sessions({ range, page, query }: { range: Range; page: number; query: string }) {
  const { rows, total } = await listSessions(getDb(), range, page);
  const pages = Math.max(1, Math.ceil(total / SESSIONS_PER_PAGE));
  const device = { mobile: "Phone", tablet: "Tablet", desktop: "Computer" } as Record<string, string>;
  return (
    <div className="min-w-0">
      <ReportTable
        id="sessions-heading"
        title="Sessions"
        note={`${n(total)} in this period, newest first. Open one to see each step.`}
        columns={[
          { label: "Started (UTC)" },
          { label: "Landing page" },
          { label: "Pages", numeric: true },
          { label: "Length", numeric: true },
          { label: "From" },
          { label: "Place" },
          { label: "Device" },
        ]}
        rows={rows.map((r) => [
          <Link key="link" href={`/haseebali1977/visitors/sessions/${r.id}`} className="text-link">
            {dateTime(r.startedAt)}
          </Link>,
          r.landingPath,
          n(r.pageViews),
          formatDuration(r.durationMs),
          r.referrerHost ?? "Direct",
          [r.city, countryName(r.country)].filter(Boolean).join(", "),
          `${device[r.device] ?? r.device}, ${r.browser}`,
        ])}
      />
      {pages > 1 ? (
        <nav aria-label="Session pages" className="mt-s4 flex items-center gap-s4 text-small">
          <PageLink page={page - 1} query={query} disabled={page <= 1}>
            Newer
          </PageLink>
          <span className="tabular text-ink-2">
            Page {page} of {pages}
          </span>
          <PageLink page={page + 1} query={query} disabled={page >= pages}>
            Older
          </PageLink>
        </nav>
      ) : null}
    </div>
  );
}

function PageLink({ page, query, disabled, children }: { page: number; query: string; disabled: boolean; children: string }) {
  if (disabled) return <span className={cn("text-ink-3")}>{children}</span>;
  return (
    <Link href={`/haseebali1977/visitors?${query}&page=${page}#sessions-heading`} className="text-link">
      {children}
    </Link>
  );
}
