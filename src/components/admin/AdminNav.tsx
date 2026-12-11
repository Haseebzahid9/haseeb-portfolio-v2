"use client";

import { Briefcase } from "@phosphor-icons/react/dist/ssr/Briefcase";
import { Certificate } from "@phosphor-icons/react/dist/ssr/Certificate";
import { CheckSquare } from "@phosphor-icons/react/dist/ssr/CheckSquare"; // vibe-ignore: the menu icon of the review page, not a bullet
import { ChartLine } from "@phosphor-icons/react/dist/ssr/ChartLine";
import { ChatText } from "@phosphor-icons/react/dist/ssr/ChatText";
import { ClockCounterClockwise } from "@phosphor-icons/react/dist/ssr/ClockCounterClockwise";
import { Envelope } from "@phosphor-icons/react/dist/ssr/Envelope";
import { FileText } from "@phosphor-icons/react/dist/ssr/FileText";
import { FolderSimple } from "@phosphor-icons/react/dist/ssr/FolderSimple";
import { Gear } from "@phosphor-icons/react/dist/ssr/Gear";
import { GraduationCap } from "@phosphor-icons/react/dist/ssr/GraduationCap";
import { SquaresFour } from "@phosphor-icons/react/dist/ssr/SquaresFour";
import { Stack } from "@phosphor-icons/react/dist/ssr/Stack";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { ease, motionV4 } from "@/components/motion/timing";
import { cn } from "@/lib/cn";

export const adminGroups = [
  {
    title: "Watch",
    items: [
      { href: "/haseebali1977", label: "Dashboard", icon: SquaresFour },
      { href: "/haseebali1977/visitors", label: "Visitors", icon: ChartLine },
      { href: "/haseebali1977/messages", label: "Messages", icon: Envelope },
      { href: "/haseebali1977/guide", label: "Guide", icon: ChatText },
      { href: "/haseebali1977/activity", label: "Activity", icon: ClockCounterClockwise },
    ],
  },
  {
    title: "Edit",
    items: [
      { href: "/haseebali1977/projects", label: "Projects", icon: FolderSimple },
      { href: "/haseebali1977/experience", label: "Experience", icon: Briefcase },
      { href: "/haseebali1977/education", label: "Education", icon: GraduationCap },
      { href: "/haseebali1977/skills", label: "Skills", icon: Stack },
      { href: "/haseebali1977/certificates", label: "Certificates", icon: Certificate },
      { href: "/haseebali1977/resume", label: "Resume", icon: FileText },
      { href: "/haseebali1977/review", label: "Needs review", icon: CheckSquare },
      { href: "/haseebali1977/settings", label: "Settings", icon: Gear },
    ],
  },
];

/**
 * The admin menu on navy (owner decision 9): grouped, each item with a circular icon holder. One highlight glides to
 * the current page and fills its circle. Collapsed, only the circles show and the names stay for screen readers.
 */
export function AdminNav({ unread, collapsed = false, onNavigate }: { unread: number; collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const glide = useId();
  const active = (href: string) => (href === "/haseebali1977" ? pathname === href : pathname.startsWith(href));
  return (
    <motion.nav layoutRoot aria-label="Admin" className="flex flex-col gap-s4 text-small">
      {adminGroups.map((group) => (
        <div key={group.title} className="flex flex-col gap-s1">
          <p className={cn("px-s2 text-label text-on-navy-2", collapsed && "sr-only")}>{group.title}</p>
          {group.items.map((item) => {
            const on = active(item.href);
            const badge = item.href === "/haseebali1977/messages" && unread > 0;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative flex min-h-target items-center gap-s3 rounded-chip pr-s3 pl-s1 whitespace-nowrap transition-colors",
                  on ? "font-medium text-on-navy" : "text-on-navy-2 hover:text-on-navy",
                  collapsed && "w-target justify-center px-0",
                )}
              >
                {on ? (
                  <motion.span
                    aria-hidden="true"
                    layoutId={glide}
                    className="absolute inset-0 bg-navy-rule"
                    style={{ borderRadius: 999 }}
                    transition={{ duration: reduce ? 0 : motionV4.glide, ease: ease.inOut }}
                  />
                ) : null}
                <span aria-hidden="true" className={cn("relative inline-grid size-chip shrink-0 place-items-center rounded-chip transition-colors", on ? "bg-teal-on-navy text-navy" : "border border-navy-rule")}>
                  <item.icon size={18} />
                </span>
                <span className={cn("relative", collapsed && "sr-only")}>{item.label}</span>
                {badge ? (
                  <span className={cn("tabular relative inline-grid min-w-s5 place-items-center rounded-chip bg-teal-on-navy px-s1 text-label text-navy", collapsed ? "absolute -top-s1 -right-s1" : "ml-auto")}>
                    {unread}
                    <span className="sr-only"> unread</span>
                  </span>
                ) : null}
              </Link>
            );
          })}
        </div>
      ))}
    </motion.nav>
  );
}
