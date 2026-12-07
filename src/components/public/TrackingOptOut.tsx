"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/public/Button";
import { forgetVisitor } from "@/lib/analytics/client";
import { OPT_OUT_KEY } from "@/lib/site";

const CHANGE = "tracking-choice";

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGE, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGE, notify);
  };
}

function read() {
  try {
    return window.localStorage.getItem(OPT_OUT_KEY) === "1";
  } catch {
    return false;
  }
}

/** The "Don't track me" choice, kept in this browser. Visitor statistics must check it before recording anything. */
export function TrackingOptOut() {
  const optedOut = useSyncExternalStore(subscribe, read, () => false);
  const toggle = () => {
    try {
      if (optedOut) window.localStorage.removeItem(OPT_OUT_KEY);
      else {
        window.localStorage.setItem(OPT_OUT_KEY, "1");
        forgetVisitor();
      }
    } catch {
      // Storage is blocked, so there is nothing to remember the choice in.
    }
    window.dispatchEvent(new Event(CHANGE));
  };
  return (
    <section id="do-not-track" aria-labelledby="do-not-track-heading" className="mt-s8 max-w-reading border-t border-rule pt-s5">
      <h2 id="do-not-track-heading" className="text-heading">
        Don&apos;t track me
      </h2>
      <p aria-live="polite" className="mt-s3 text-body">
        {optedOut ? "Visit statistics are off for this browser." : "Visit statistics are on for this browser."}
      </p>
      <Button variant="outline" className="mt-s4" aria-pressed={optedOut} onClick={toggle}>
        Don&apos;t track this browser
      </Button>
    </section>
  );
}
