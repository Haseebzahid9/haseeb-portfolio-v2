/**
 * Session cookie hardening (SEC-04). @supabase/ssr defaults to httpOnly: false because its browser client reads
 * the cookie. This site signs in only through server route handlers, so script access is never needed.
 * Secure is off outside production so http://localhost keeps working.
 */
export type CookieOptions = {
  httpOnly?: boolean;
  secure?: boolean;
  sameSite?: boolean | "lax" | "strict" | "none";
  [key: string]: unknown;
};

export function hardenCookieOptions(options: CookieOptions | undefined, production: boolean): CookieOptions {
  return { ...options, httpOnly: true, secure: production, sameSite: "lax" };
}
