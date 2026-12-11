"use client";

import { ArrowSquareOut } from "@phosphor-icons/react/dist/ssr/ArrowSquareOut";
import { Bell } from "@phosphor-icons/react/dist/ssr/Bell";
import { Gear } from "@phosphor-icons/react/dist/ssr/Gear";
import { IdentificationCard } from "@phosphor-icons/react/dist/ssr/IdentificationCard";
import { UserCircle } from "@phosphor-icons/react/dist/ssr/UserCircle";
import { List } from "@phosphor-icons/react/dist/ssr/List";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/ssr/MagnifyingGlass";
import { SidebarSimple } from "@phosphor-icons/react/dist/ssr/SidebarSimple";
import { X } from "@phosphor-icons/react/dist/ssr/X";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useRef, useSyncExternalStore, type ReactNode } from "react";
import { AdminNav } from "@/components/admin/AdminNav";
import { Breadcrumbs } from "@/components/admin/Breadcrumbs";
import { CommandPalette, openSearch } from "@/components/admin/CommandPalette";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";

const RAIL_KEY = "admin-rail";
const RAIL_EVENT = "admin-rail-change";

/** Whether the sidebar is folded to icons, remembered on this device. */
function useRail() {
  const collapsed = useSyncExternalStore(
    (notify) => {
      window.addEventListener(RAIL_EVENT, notify);
      return () => window.removeEventListener(RAIL_EVENT, notify);
    },
    () => window.localStorage.getItem(RAIL_KEY) === "1",
    () => false,
  );
  const toggle = () => {
    window.localStorage.setItem(RAIL_KEY, collapsed ? "0" : "1");
    window.dispatchEvent(new Event(RAIL_EVENT));
  };
  return [collapsed, toggle] as const;
}

const round = "relative inline-grid size-target shrink-0 place-items-center rounded-chip border border-rule bg-surface text-ink-2 hover:border-accent hover:text-accent-strong";

const item = "flex min-h-target w-full items-center gap-s3 rounded-button px-s2 transition-colors hover:bg-accent-wash hover:text-accent-strong";

function Where() {
  const pathname = usePathname();
  return pathname === "/haseebali1977" ? <p className="text-small font-semibold">Dashboard</p> : <Breadcrumbs />;
}

/** Sidebar, top bar and content of the admin (owner decision 9). The page itself is the only scrolling area. */
export function AdminShell({ unread, email, avatar, children }: { unread: number; email: string; avatar?: string | null; children: ReactNode }) {
  const [collapsed, toggle] = useRail();
  const drawer = useRef<HTMLDialogElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const closeDrawer = () => drawer.current?.close();

  return (
    <div className="flex min-h-dvh">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-s4 focus:left-s4 focus:z-50 focus:rounded-button focus:bg-surface focus:px-s4 focus:py-s3 focus:text-small focus:font-medium">
        Skip to content
      </a>

      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 flex-col gap-s4 overflow-x-hidden overflow-y-auto bg-navy p-s3 text-on-navy lg:flex [&_:focus-visible]:outline-teal-on-navy",
          collapsed ? "w-18" : "w-62",
        )}
      >
        <Link href="/haseebali1977" aria-label="Admin dashboard" className="self-start">
          {collapsed ? <Logo tone="on-navy" size={44} name="Admin" /> : <Logo variant="wordmark" tone="on-navy" name="Admin" size={36} />}
        </Link>
        <AdminNav unread={unread} collapsed={collapsed} />
        <button type="button" onClick={toggle} aria-pressed={collapsed} className="mt-auto flex min-h-target items-center gap-s3 rounded-chip pl-s1 text-small text-on-navy-2 hover:text-on-navy">
          <span aria-hidden="true" className="inline-grid size-chip shrink-0 place-items-center">
            <SidebarSimple size={18} />
          </span>
          <span className={cn("whitespace-nowrap", collapsed && "sr-only")}>Collapse sidebar</span>
        </button>
      </aside>

      <dialog ref={drawer} aria-label="Admin menu" className="m-0 h-dvh max-h-none w-72 max-w-[85vw] overflow-y-auto bg-navy p-s4 text-on-navy backdrop:bg-navy/60 lg:hidden [&_:focus-visible]:outline-teal-on-navy">
        <div className="mb-s4 flex items-center justify-between">
          <Logo variant="wordmark" tone="on-navy" name="Admin" size={32} />
          <button type="button" onClick={closeDrawer} className="inline-grid size-target place-items-center rounded-chip text-on-navy">
            <X size={20} aria-hidden="true" />
            <span className="sr-only">Close menu</span>
          </button>
        </div>
        <AdminNav unread={unread} onNavigate={closeDrawer} />
      </dialog>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-header items-center gap-s3 border-b border-rule bg-paper px-s4 lg:px-s7">
          <button type="button" onClick={() => drawer.current?.showModal()} className={cn(round, "lg:hidden")}>
            <List size={20} aria-hidden="true" />
            <span className="sr-only">Open menu</span>
          </button>
          <div className="min-w-0 flex-1 [&_nav]:mb-0">
            <Suspense fallback={null}>
              <Where />
            </Suspense>
          </div>
          <button type="button" onClick={openSearch} aria-keyshortcuts="Control+K Meta+K" title="Search (Ctrl K)" className={round}>
            <MagnifyingGlass size={20} aria-hidden="true" />
            <span className="sr-only">Search</span>
          </button>
          <a href="/" target="_blank" rel="noopener noreferrer" title="View site" className={cn(round, "max-sm:hidden")}>
            <ArrowSquareOut size={20} aria-hidden="true" />
            <span className="sr-only">View site (opens in new tab)</span>
          </a>
          <Link href="/haseebali1977/messages" title="Messages" className={round}>
            <Bell size={20} aria-hidden="true" />
            <span className="sr-only">{unread ? `${unread} unread messages` : "No unread messages"}</span>
            {unread ? <span aria-hidden="true" className="absolute top-s2 right-s2 size-s2 rounded-chip bg-accent" /> : null}
          </Link>
          <details ref={menu} className="relative">
            <summary aria-label="Account menu" className="block size-target cursor-pointer list-none overflow-hidden rounded-chip border border-accent [&::-webkit-details-marker]:hidden">
              {/* eslint-disable-next-line @next/next/no-img-element -- the owner's own small photo */}
              <img src={avatar ?? "/admin-profile.jpeg"} alt="" width={44} height={44} className="size-full object-cover" />
            </summary>
            <div
              className="pop absolute right-0 z-40 mt-s2 flex w-64 origin-top-right flex-col items-start gap-s1 rounded-card border border-rule bg-surface p-s3 text-small shadow-card"
              onClick={() => menu.current?.removeAttribute("open")}
            >
              <p className="max-w-full border-b border-rule px-s2 pb-s2 break-all text-ink-3">{email}</p>
              <Link href="/haseebali1977/account" className={item}>
                <UserCircle size={18} aria-hidden="true" />
                Photo and password
              </Link>
              <Link href="/haseebali1977/settings/identity" className={item}>
                <IdentificationCard size={18} aria-hidden="true" />
                Profile details
              </Link>
              <Link href="/haseebali1977/settings" className={item}>
                <Gear size={18} aria-hidden="true" />
                Settings
              </Link>
              <a href="/" target="_blank" rel="noopener noreferrer" className={cn(item, "sm:hidden")}>
                <ArrowSquareOut size={18} aria-hidden="true" />
                View site
              </a>
              <div className="w-full border-t border-rule pt-s2">
                <SignOutButton />
              </div>
            </div>
          </details>
        </header>
        <main id="content" tabIndex={-1} className="min-w-0 flex-1 p-s5 lg:p-s7">
          {children}
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
