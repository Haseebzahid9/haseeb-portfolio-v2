import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getDb } from "@/server/db/client";
import { AuthError, ForbiddenError } from "@/server/errors";
import { findAdminByUserId } from "@/server/services/admin-users";
import { createSupabaseServerClient } from "./supabase";

export type AdminSession = { userId: string; email: string };

/**
 * The only way into admin data (FR-053, SEC-02). Never rely on proxy.ts alone.
 * getUser() asks Supabase to verify the token, it does not just decode it. Then the user id must be in admin_users.
 * No session: AuthError (401). A valid user who is not allow-listed: the session is ended and ForbiddenError (403).
 * Cached for the length of one request, so a layout and its page share one check.
 */
export const requireAdmin = cache(async function requireAdmin(): Promise<AdminSession> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new AuthError();

  const admin = await findAdminByUserId(getDb(), data.user.id);
  if (!admin) {
    await supabase.auth.signOut().catch(() => undefined);
    throw new ForbiddenError();
  }
  return { userId: admin.userId, email: admin.email };
});

/** Same check for pages and layouts: redirects instead of throwing. */
export async function requireAdminPage(): Promise<AdminSession> {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof AuthError) redirect("/admin/login");
    if (error instanceof ForbiddenError) redirect("/admin/forbidden");
    throw error;
  }
}
