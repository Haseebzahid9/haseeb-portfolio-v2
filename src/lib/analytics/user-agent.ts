/**
 * Small user-agent reader for the Visitors report (Addendum 02 section 7). Only broad families are kept, so a visitor
 * cannot be singled out by an exact version string. Pure, so it is tested without a request.
 */

export type Device = "mobile" | "tablet" | "desktop";

const BOT =
  /bot|crawl|spider|slurp|scrape|fetch|preview|headless|lighthouse|pagespeed|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|go-http|java\/|httpclient|facebookexternalhit|embedly|whatsapp|telegram|discord|slack|vercel/i;

/** True for crawlers, link previews, monitors and scripted clients. An empty user agent counts as a bot. */
export function isBot(userAgent: string | null | undefined): boolean {
  return !userAgent || BOT.test(userAgent);
}

export function deviceOf(userAgent: string, screenWidth?: number): Device {
  if (/ipad|tablet|playbook|silk/i.test(userAgent) || (/android/i.test(userAgent) && !/mobile/i.test(userAgent))) {
    return "tablet";
  }
  if (/mobi|iphone|ipod|android|windows phone/i.test(userAgent)) return "mobile";
  // iPadOS reports a desktop Safari user agent; a touch screen narrower than a laptop is the remaining clue.
  if (screenWidth && screenWidth > 0 && screenWidth < 768) return "mobile";
  return "desktop";
}

export function osOf(userAgent: string): string {
  if (/windows/i.test(userAgent)) return "Windows";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "iOS";
  if (/android/i.test(userAgent)) return "Android";
  if (/cros/i.test(userAgent)) return "ChromeOS";
  if (/mac os x|macintosh/i.test(userAgent)) return "macOS";
  if (/linux/i.test(userAgent)) return "Linux";
  return "Other";
}

export function browserOf(userAgent: string): string {
  // Order matters: Edge, Opera and Samsung Internet also carry "Chrome", and Chrome carries "Safari".
  if (/edg(e|a|ios)?\//i.test(userAgent)) return "Edge";
  if (/opr\/|opera/i.test(userAgent)) return "Opera";
  if (/samsungbrowser/i.test(userAgent)) return "Samsung Internet";
  if (/firefox|fxios/i.test(userAgent)) return "Firefox";
  if (/chrome|crios|chromium/i.test(userAgent)) return "Chrome";
  if (/safari/i.test(userAgent)) return "Safari";
  return "Other";
}

/** Host of an external referrer, or null for none, an unreadable value or the site itself. */
export function referrerHost(referrer: string | undefined, siteUrl: string): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "").toLowerCase();
    const own = new URL(siteUrl).hostname.replace(/^www\./, "").toLowerCase();
    return host && host !== own ? host.slice(0, 120) : null;
  } catch {
    return null;
  }
}
