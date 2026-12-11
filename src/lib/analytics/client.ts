import { OPT_OUT_KEY } from "@/lib/site";
import { SESSION_IDLE_MS } from "@/lib/analytics/limits";
import type { AnalyticsEventInput, CollectInput } from "@/lib/schemas/analytics";

/**
 * Browser side of the first-party analytics (Addendum 02 section 7). Nothing is sent when the visitor chose
 * "Don't track me", the browser sends Do Not Track or Global Privacy Control, or the browser is automated.
 * Events are batched and sent to the site itself; no cookies are set.
 */

const VISITOR_KEY = "analytics-visitor";
const SESSION_KEY = "analytics-session";
const ENDPOINT = "/api/v1/analytics/collect";
const FLUSH_MS = 2000;
const MAX_QUEUE = 20;

type Signals = { optedOut: boolean; doNotTrack: boolean; gpc: boolean; automated: boolean; path: string };

/** Pure, so the rules can be tested without a browser. */
export function trackingAllowed(signals: Signals): boolean {
  return !signals.optedOut && !signals.doNotTrack && !signals.gpc && !signals.automated && !signals.path.startsWith("/haseebali1977");
}

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isTrackingAllowed(): boolean {
  if (typeof window === "undefined") return false;
  const store = storage();
  if (!store) return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string };
  const dnt = nav.doNotTrack ?? (window as Window & { doNotTrack?: string }).doNotTrack ?? nav.msDoNotTrack;
  return trackingAllowed({
    optedOut: store.getItem(OPT_OUT_KEY) === "1",
    doNotTrack: dnt === "1" || dnt === "yes",
    gpc: nav.globalPrivacyControl === true,
    automated: nav.webdriver === true,
    path: window.location.pathname,
  });
}

/** Removes the stored identifiers, for the "Don't track me" choice. */
export function forgetVisitor(): void {
  queue = [];
  const store = storage();
  store?.removeItem(VISITOR_KEY);
  store?.removeItem(SESSION_KEY);
}

type StoredSession = { id: string; last: number };

/** Keeps the session while the visitor is active; starts a new one after 30 minutes without activity. */
export function nextSession(stored: StoredSession | null, now: number, newId: () => string) {
  if (stored && now - stored.last < SESSION_IDLE_MS) return { session: { id: stored.id, last: now }, fresh: false };
  return { session: { id: newId(), last: now }, fresh: true };
}

function readSession(store: Storage): StoredSession | null {
  try {
    const value = JSON.parse(store.getItem(SESSION_KEY) ?? "null") as StoredSession | null;
    return value && typeof value.id === "string" && typeof value.last === "number" ? value : null;
  } catch {
    return null;
  }
}

function ids(store: Storage) {
  let visitorId = store.getItem(VISITOR_KEY);
  if (!visitorId || !/^[0-9a-f-]{36}$/i.test(visitorId)) {
    visitorId = crypto.randomUUID();
    store.setItem(VISITOR_KEY, visitorId);
  }
  const { session, fresh } = nextSession(readSession(store), Date.now(), () => crypto.randomUUID());
  store.setItem(SESSION_KEY, JSON.stringify(session));
  return { visitorId, sessionId: session.id, fresh };
}

/** Landing details: referrer, campaign tags and screen width. Sent once, with the first batch of a session. */
function landing(): Pick<CollectInput, "referrer" | "utm" | "screen"> {
  const params = new URLSearchParams(window.location.search);
  const tag = (name: string) => params.get(`utm_${name}`)?.trim().slice(0, 120) || undefined;
  const utm = { source: tag("source"), medium: tag("medium"), campaign: tag("campaign") };
  return {
    referrer: document.referrer ? document.referrer.slice(0, 500) : undefined,
    utm: utm.source || utm.medium || utm.campaign ? utm : undefined,
    screen: Math.min(Math.round(window.screen?.width ?? 0), 10_000),
  };
}

let queue: AnalyticsEventInput[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let pendingLanding: ReturnType<typeof landing> | null = null;

function send(beacon: boolean) {
  clearTimeout(timer);
  timer = undefined;
  if (!queue.length || !isTrackingAllowed()) {
    queue = [];
    return;
  }
  const store = storage();
  if (!store) return;
  const { visitorId, sessionId, fresh } = ids(store);
  if (fresh) pendingLanding = landing();
  const body: CollectInput = { visitorId, sessionId, events: queue.splice(0, MAX_QUEUE), ...(pendingLanding ?? {}) };
  pendingLanding = null;
  const json = JSON.stringify(body);
  if (beacon && navigator.sendBeacon?.(ENDPOINT, new Blob([json], { type: "application/json" }))) return;
  fetch(ENDPOINT, { method: "POST", body: json, headers: { "content-type": "application/json" }, keepalive: true }).catch(
    () => undefined,
  );
}

/** Queues one event. Sent within two seconds, or at once when the page is hidden. */
export function track(event: Omit<AnalyticsEventInput, "path"> & { path?: string }): void {
  if (!isTrackingAllowed()) return;
  queue.push({ path: window.location.pathname.slice(0, 300), ...event });
  if (queue.length >= MAX_QUEUE) send(false);
  else timer ??= setTimeout(() => send(false), FLUSH_MS);
}

/** Sends whatever is queued with sendBeacon, which survives the page closing. */
export function flush(): void {
  send(true);
}

/** Deepest point reached in a scrolling element or the page, 0 to 100. */
export function scrollPercent(scroller?: Element | null): number {
  const element = scroller ?? document.documentElement;
  const range = element.scrollHeight - element.clientHeight;
  if (range <= 0) return 100;
  const top = scroller ? scroller.scrollTop : window.scrollY;
  return Math.max(0, Math.min(100, Math.round((top / range) * 100)));
}
