/**
 * Where to go after login (FR-052). Only paths inside /haseebali1977 are allowed, so a crafted link cannot send the
 * owner to another site. Anything else becomes /haseebali1977.
 */
export function safeNext(next: string | null | undefined): string {
  if (!next) return "/haseebali1977";
  if (!/^\/haseebali1977(\/[A-Za-z0-9._~\-/%]*)?(\?[A-Za-z0-9._~\-/%=&]*)?$/.test(next)) return "/haseebali1977";
  if (next.includes("//") || next.includes("..")) return "/haseebali1977";
  if (next === "/haseebali1977/login" || next.startsWith("/haseebali1977/login?") || next.startsWith("/haseebali1977/forbidden"))
    return "/haseebali1977";
  return next;
}
