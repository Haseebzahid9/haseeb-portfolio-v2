"use client";

import { useSyncExternalStore } from "react";

const ZONE = "Asia/Karachi";
const REFRESH_MS = 30_000;

const subscribe = (notify: () => void) => {
  const timer = window.setInterval(notify, REFRESH_MS);
  return () => window.clearInterval(timer);
};

const now = () =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: ZONE }).format(new Date());

/**
 * The owner's local time in Lahore, refreshed every 30 seconds. The server renders an empty line of the same height,
 * so the page does not shift and the server and browser never disagree about the time.
 */
export function LocalTime() {
  const time = useSyncExternalStore(subscribe, now, () => "");
  return <p className="min-h-s5 text-small font-normal text-ink-2">{time ? `Local time: ${time} (UTC+5)` : null}</p>;
}