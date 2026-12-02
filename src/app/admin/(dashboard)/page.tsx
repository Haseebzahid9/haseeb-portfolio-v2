import { requireAdminPage } from "@/server/auth/requireAdmin";

export const metadata = { title: "Dashboard" };
export const instant = false;

// Empty shell for Phase 2. Panels (messages, drafts, content health) arrive in Phase 5.
// The page checks access itself as well as the layout (CLAUDE.md rule 5, SEC-02).
export default async function DashboardPage() {
  await requireAdminPage();
  return (
    <>
      <h1 className="text-title">Dashboard</h1>
      <p className="mt-s4 max-w-reading text-lead text-ink-2">Signed in. Content management is built in Phase 5.</p>
    </>
  );
}
