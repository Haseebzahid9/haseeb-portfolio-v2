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
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";

const groups = [
  {
    title: "Watch",
    items: [
      { href: "/admin", label: "Dashboard", icon: SquaresFour },
      { href: "/admin/visitors", label: "Visitors", icon: ChartLine },
      { href: "/admin/messages", label: "Messages", icon: Envelope },
      { href: "/admin/guide", label: "Guide", icon: ChatText },
      { href: "/admin/activity", label: "Activity", icon: ClockCounterClockwise },
    ],
  },
  {
    title: "Edit",
    items: [
      { href: "/admin/projects", label: "Projects", icon: FolderSimple },
      { href: "/admin/experience", label: "Experience", icon: Briefcase },
      { href: "/admin/education", label: "Education", icon: GraduationCap },
      { href: "/admin/skills", label: "Skills", icon: Stack },
      { href: "/admin/certificates", label: "Certificates", icon: Certificate },
      { href: "/admin/resume", label: "Resume", icon: FileText },
      { href: "/admin/review", label: "Needs review", icon: CheckSquare },
      { href: "/admin/settings", label: "Settings", icon: Gear },
    ],
  },
];

/** The admin menu on navy (Addendum 02 section 8). One scrolling row on narrow screens, a column from 1024 px. */
export function AdminNav({ unread }: { unread: number }) {
  const pathname = usePathname();
  const active = (href: string) => (href === "/admin" ? pathname === href : pathname.startsWith(href));
  return (
    <nav aria-label="Admin" className="flex gap-s1 overflow-x-auto p-s1 text-small lg:flex-col lg:gap-s5 lg:overflow-visible">
      {groups.map((group) => (
        <div key={group.title} className="flex gap-s1 lg:flex-col">
          <p className="hidden px-s3 pb-s1 text-on-navy-2 lg:block">{group.title}</p>
          {group.items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active(item.href) ? "page" : undefined}
              className={cn(
                "flex min-h-target shrink-0 items-center gap-s3 rounded-control border px-s3 whitespace-nowrap",
                active(item.href)
                  ? "border-teal-on-navy font-medium text-on-navy"
                  : "border-transparent text-on-navy-2 hover:border-navy-rule hover:text-on-navy",
              )}
            >
              <Icon icon={item.icon} />
              {item.label}
              {item.href === "/admin/messages" && unread ? (
                <span className="tabular ml-auto text-teal-on-navy">
                  {unread}
                  <span className="sr-only"> unread</span>
                </span>
              ) : null}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
