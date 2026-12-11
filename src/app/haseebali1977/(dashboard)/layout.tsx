import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Toaster } from "@/components/admin/Toaster";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { getDb } from "@/server/db/client";
import { readAvatarUrl } from "@/server/services/account";
import { unreadCount } from "@/server/services/admin-messages";

// Admin content depends on the signed-in session, so navigations wait for the server.
export const instant = false;

// Every admin page renders behind this guard (FR-053). It reads the session at request time, so it sits in Suspense.
async function Guarded({ children }: { children: ReactNode }) {
  const admin = await requireAdminPage();
  const [unread, avatar] = await Promise.all([unreadCount(getDb()), readAvatarUrl(admin.userId).catch(() => null)]);
  return (
    <>
      <AdminShell unread={unread} email={admin.email} avatar={avatar}>
        {children}
      </AdminShell>
      <Toaster />
    </>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/haseebali1977">) {
  return (
    <Suspense fallback={<p className="p-s5 text-small text-ink-2">Loading</p>}>
      <Guarded>{children}</Guarded>
    </Suspense>
  );
}