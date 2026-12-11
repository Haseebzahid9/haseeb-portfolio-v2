"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const names: Record<string, string> = { review: "Needs review", sessions: "Session", account: "Account" };
const details: Record<string, string> = { projects: "Edit project", messages: "Message", sessions: "Session" };

const title = (part: string) => names[part] ?? part.charAt(0).toUpperCase() + part.slice(1).replace(/[-_]/g, " ");

/** Where this page sits. Not shown on the dashboard itself. */
export function breadcrumbs(pathname: string): { label: string; href: string }[] {
  const parts = pathname.split("/").filter(Boolean).slice(1);
  if (!parts.length) return [];
  const crumbs = [{ label: "Dashboard", href: "/haseebali1977" }];
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    // "sessions" has no page of its own; the entry after it stands for the session.
    if (part === "sessions") continue;
    const parent = parts[index - 1];
    const label = parent === "settings" ? title(part) : (details[parent] ?? title(part));
    crumbs.push({ label, href: `/haseebali1977/${parts.slice(0, index + 1).join("/")}` });
  }
  return crumbs;
}

export function Breadcrumbs() {
  const crumbs = breadcrumbs(usePathname());
  if (!crumbs.length) return null;
  return (
    <nav aria-label="Breadcrumb" className="mb-s4 text-small">
      <ol className="flex flex-wrap gap-x-s3 text-ink-2">
        {crumbs.map((crumb, index) => (
          <li key={crumb.href} className="flex gap-s3">
            {index ? <span aria-hidden="true">/</span> : null}
            {index === crumbs.length - 1 ? (
              <span aria-current="page">{crumb.label}</span>
            ) : (
              <Link href={crumb.href} className="text-link">
                {crumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
