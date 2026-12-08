"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ease, motionV4 } from "@/components/motion/timing";

/**
 * Small circles at the right edge of the home page, one per section (owner decision, 8 Dec 2026). The filled circle
 * glides to the section in view. Each circle is a labelled link. Shown on wide screens only.
 */
export function SectionRail({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const reduce = useReducedMotion();

  useEffect(() => {
    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }
        const first = items.find((item) => visible.has(item.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const item of items) {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  return (
    <motion.nav layoutRoot aria-label="Sections" className="fixed top-1/2 right-s2 z-30 hidden -translate-y-1/2 xl:block">
      <ul className="flex flex-col">
        {items.map((item) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined} title={item.label} className="relative grid size-6 place-items-center">
              <span aria-hidden="true" className="size-s2 rounded-chip border border-control bg-surface" />
              {active === item.id ? (
                <motion.span
                  aria-hidden="true"
                  layoutId="section-rail"
                  className="absolute inset-s1 bg-accent"
                  style={{ borderRadius: "50%" }}
                  transition={{ duration: reduce ? 0 : motionV4.glide, ease: ease.inOut }}
                />
              ) : null}
              <span className="sr-only">{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </motion.nav>
  );
}
