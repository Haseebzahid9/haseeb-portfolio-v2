"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * The contents of a case study. On desktop it stays beside the text, marks the section being read and shows how far
 * through the sections the reader is (Addendum 02 section 5.5). On small screens it is a plain list of links.
 */
export function ContentsNav({ items, className }: { items: { id: string; title: string }[]; className?: string }) {
  const [current, setCurrent] = useState(items[0]?.id);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      const sections = items.flatMap((item) => document.getElementById(item.id) ?? []);
      if (!sections.length) return;
      const line = window.innerHeight / 3;
      const reached = sections.filter((section) => section.getBoundingClientRect().top <= line);
      setCurrent((reached.at(-1) ?? sections[0]).id);
      const top = sections[0].getBoundingClientRect().top;
      const height = sections.at(-1)!.getBoundingClientRect().bottom - top - window.innerHeight;
      const done = height > 0 ? Math.min(Math.max(-top / height, 0), 1) : Number(top < line);
      if (bar.current) bar.current.style.transform = `scaleX(${done})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return (
    <nav aria-label="In this case study" className={className}>
      <div className="lg:sticky lg:top-header-md lg:pt-s5">
        <p className="text-label font-medium text-ink-3">In this case study</p>
        <div aria-hidden="true" className="mt-s2 bg-rule max-lg:hidden">
          <div ref={bar} className="h-px origin-left scale-x-0 bg-accent" />
        </div>
        <ol className="mt-s3 flex flex-wrap gap-x-s5 gap-y-s2 text-small lg:flex-col">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={item.id === current ? "location" : undefined}
                className={cn("text-link lg:no-underline lg:aria-[current]:font-semibold lg:aria-[current]:underline")}
              >
                {item.title}
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
