import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { Breadcrumbs } from "@/components/admin/Breadcrumbs";
import { CommandPalette } from "@/components/admin/CommandPalette";
import { Toaster } from "@/components/admin/Toaster";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { Logo } from "@/components/brand/Logo";
import { getDb } from "@/server/db/client";
import { unreadCount } from "@/server/services/admin-messages";

// Admin content depends on the signed-in session, so navigations wait for the server.
export const instant = false;

// Every admin page renders behind this guard (FR-053). It reads the session at request time, so it sits in Suspense.
async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdminPage();
  const unread = await unreadCount(getDb());
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-s4 focus:left-s4 focus:z-50 focus:rounded-button focus:bg-surface focus:px-s4 focus:py-s3 focus:text-small focus:font-medium"
      >
        Skip to content
      </a>
      <aside className="flex flex-col gap-s4 border-b border-navy-rule bg-navy p-s4 text-on-navy lg:sticky lg:top-0 lg:h-dvh lg:w-62 lg:shrink-0 lg:overflow-y-auto lg:border-b-0">
        <Link href="/admin" aria-label="Admin dashboard" className="self-start">
          <Logo variant="wordmark" tone="on-navy" name="Admin" size={32} />
        </Link>
        <CommandPalette />
        <AdminNav unread={unread} />
        <div className="mt-auto flex flex-wrap items-center gap-s4 text-small lg:flex-col lg:items-start lg:gap-s2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-on-navy underline underline-offset-4"
          >
            View site<span className="sr-only"> (opens in new tab)</span>
          </a>
          <p className="break-all text-on-navy-2">{admin.email}</p>
          <SignOutButton tone="on-navy" />
        </div>
      </aside>
      <main id="content" tabIndex={-1} className="min-w-0 flex-1 p-s5 lg:p-s7">
        <Suspense fallback={null}>
          <Breadcrumbs />
        </Suspense>
        {children}
      </main>
      <Toaster />
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-s5 text-small text-ink-2">Loading</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
