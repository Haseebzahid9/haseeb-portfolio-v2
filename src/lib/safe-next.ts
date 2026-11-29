/**
 * Where to go after login (FR-052). Only paths inside /admin are allowed, so a crafted link cannot send the
 * owner to another site. Anything else becomes /admin.
 */
export function safeNext(next: string | null | undefined): string {
  if (!next) return "/admin";
  if (!/^\/admin(\/[A-Za-z0-9._~\-/%]*)?(\?[A-Za-z0-9._~\-/%=&]*)?$/.test(next)) return "/admin";
  if (next.includes("//") || next.includes("..")) return "/admin";
  if (next === "/admin/login" || next.startsWith("/admin/login?") || next.startsWith("/admin/forbidden"))
    return "/admin";
  return next;
}
