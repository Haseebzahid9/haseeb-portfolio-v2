"use client";

import { useEffect } from "react";
import { HERO_SEEN_ATTRIBUTE, HERO_SEEN_KEY } from "@/lib/hero";

/** Records that the load sequence has played, so it runs only once per session (UI_UX 8.2). */
export function HeroSeen() {
  useEffect(() => {
    try {
      sessionStorage.setItem(HERO_SEEN_KEY, "1");
    } catch {
      // Storage can be blocked. The sequence then plays once per full page load.
    }
    const done = () => document.documentElement.setAttribute(HERO_SEEN_ATTRIBUTE, "");
    const timer = window.setTimeout(done, 600);
    return () => {
      window.clearTimeout(timer);
      done();
    };
  }, []);
  return null;
}
