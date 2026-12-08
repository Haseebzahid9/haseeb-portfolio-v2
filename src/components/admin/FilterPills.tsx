"use client";

import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useId } from "react";
import { ease, motionV4 } from "@/components/motion/timing";
import { cn } from "@/lib/cn";

/** A row of filter links as one control: the filled pill glides to the chosen one. */
export function FilterPills({ label, items }: { label: string; items: { href: string; label: string; active: boolean }[] }) {
  const reduce = useReducedMotion();
  const id = useId();
  return (
    <nav aria-label={label} className="inline-flex max-w-full flex-wrap gap-s1 rounded-card border border-rule bg-surface p-s1 shadow-card">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={item.active ? "page" : undefined}
          className={cn(
            "relative inline-flex min-h-target-fine items-center rounded-chip px-s4 text-small transition-[color,transform] duration-(--dur-press) active:scale-[0.97] pointer-coarse:min-h-target",
            item.active ? "font-medium text-on-accent" : "text-ink-2 hover:text-accent-strong",
          )}
        >
          {item.active ? (
            <motion.span aria-hidden="true" layoutId={id} className="absolute inset-0 bg-accent" style={{ borderRadius: 999 }} transition={{ duration: reduce ? 0 : motionV4.glide, ease: ease.inOut }} />
          ) : null}
          <span className="relative">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}
