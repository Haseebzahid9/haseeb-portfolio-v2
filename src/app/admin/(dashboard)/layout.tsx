import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { requireAdminPage } from "@/server/auth/requireAdmin";
import { Logo } from "@/components/brand/Logo";

// Admin content depends on the signed-in session, so navigations wait for the server.
export const instant = false;

// Every admin page renders behind this guard (FR-053). It reads the session at request time, so it sits in Suspense.
async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdminPage();
  return (
    <div className="flex min-h-dvh flex-col lg:flex-row">
      <aside className="flex flex-col gap-s5 border-b border-rule bg-surface p-s5 lg:w-62 lg:shrink-0 lg:border-r lg:border-b-0">
        <Link href="/admin" aria-label="Admin dashboard">
          <Logo variant="wordmark" name="Admin" size={28} />
        </Link>
        <nav aria-label="Admin" className="flex flex-col gap-s2 text-small">
          {[
            ["/admin", "Dashboard"],
            ["/admin/projects", "Projects"],
            ["/admin/experience", "Experience"],
            ["/admin/education", "Education"],
            ["/admin/skills", "Skills"],
            ["/admin/certificates", "Certificates"],
            ["/admin/messages", "Messages"],
            ["/admin/visitors", "Visitors"],
            ["/admin/resume", "Resume"],
            ["/admin/settings", "Settings"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="text-ink hover:underline">
              {label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-s2 text-small">
          <a href="/" target="_blank" rel="noopener noreferrer" className="text-link">
            View site<span className="sr-only"> (opens in new tab)</span>
          </a>
          <p className="break-all text-ink-3">{admin.email}</p>
          <SignOutButton />
        </div>
      </aside>
      <main id="content" className="min-w-0 flex-1 p-s5 lg:p-s7">
        {children}
      </main>
    </div>
  );
}

export default function DashboardLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-s5 text-small text-ink-2">Loading…</p>}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
