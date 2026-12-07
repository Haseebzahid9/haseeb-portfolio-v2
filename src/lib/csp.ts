/**
 * Content-Security-Policy for the two halves of the site (NFR-034, SEC-08).
 *
 * Public pages are static and cached, so they cannot carry a per-request nonce. Their policy allows same-origin
 * and inline scripts (Next.js needs the inline ones without a nonce) and keeps every other directive strict.
 * Admin pages render per request and get a nonce policy with 'strict-dynamic'. Owner decision, 2026-12-06:
 * nonces on admin only, recorded in docs/design-system.md.
 */
const TURNSTILE = "https://challenges.cloudflare.com";

const originOf = (url: string | undefined) => {
  try {
    return url ? new URL(url).origin : "";
  } catch {
    return "";
  }
};

type Options = { supabaseUrl?: string; dev: boolean; /** Only an https site may upgrade requests. */ https?: boolean };

const join = (directives: Record<string, string[]>) =>
  Object.entries(directives)
    .map(([name, values]) => [name, ...values.filter(Boolean)].join(" "))
    .join("; ");

function shared({ supabaseUrl, dev }: Options) {
  const supabase = originOf(supabaseUrl);
  return {
    "default-src": ["'self'"],
    "img-src": ["'self'", "data:", "blob:", supabase],
    "media-src": ["'self'", "blob:", supabase],
    "font-src": ["'self'"],
    "connect-src": ["'self'", supabase, TURNSTILE, dev ? "ws:" : ""],
    "frame-src": [TURNSTILE],
    "worker-src": ["'self'", "blob:"],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
}

export function publicCsp(options: Options): string {
  return join({
    ...shared(options),
    // 'wasm-unsafe-eval' lets pdf.js decode images inside the CV; it does not allow eval().
    "script-src": ["'self'", "'unsafe-inline'", "'wasm-unsafe-eval'", TURNSTILE, options.dev ? "'unsafe-eval'" : ""],
    "style-src": ["'self'", "'unsafe-inline'"],
    ...(options.https && !options.dev ? { "upgrade-insecure-requests": [] } : {}),
  });
}

/** `hashes` are base64 sha256 digests of the few inline scripts written by hand (the hero script). */
export function adminCsp(options: Options & { nonce: string; hashes: string[] }): string {
  return join({
    ...shared(options),
    "script-src": [
      "'self'",
      `'nonce-${options.nonce}'`,
      "'strict-dynamic'",
      ...options.hashes.map((h) => `'sha256-${h}'`),
      options.dev ? "'unsafe-eval'" : "",
    ],
    // React writes style attributes, which a nonce cannot cover.
    "style-src": ["'self'", "'unsafe-inline'"],
    ...(options.https && !options.dev ? { "upgrade-insecure-requests": [] } : {}),
  });
}

/** Headers for every response (NFR-034). HSTS only in production, where the site is served over HTTPS. */
export function securityHeaders(dev: boolean) {
  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
  ];
}
