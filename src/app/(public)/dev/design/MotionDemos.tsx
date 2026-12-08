"use client";

import { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { ease, motionV4 } from "@/components/motion/timing";
import { cn } from "@/lib/cn";

const button = "min-h-target rounded-button bg-accent px-s5 text-label text-on-accent transition-transform duration-(--dur-press) ease-out active:scale-[0.97] hover:bg-accent-strong";

function CountUp({ to }: { to: number }) {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(to);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (reduce || run === 0) return;
    const controls = animate(0, to, { duration: motionV4.count, ease: ease.out, onUpdate: (v) => setValue(Math.round(v)) });
    return () => controls.stop();
  }, [run, to, reduce]);
  return (
    <div className="flex items-center gap-s4">
      <span aria-hidden="true" className="font-mono text-title tabular-nums">
        {value}
      </span>
      <span className="sr-only">{to} published projects</span>
      <button type="button" className={button} onClick={() => setRun((n) => n + 1)}>
        Count up
      </button>
    </div>
  );
}

export function MotionDemos() {
  const reduce = useReducedMotion();
  const items = ["Home", "About", "Projects", "Resume"];
  const [active, setActive] = useState("Home");
  const [reveal, setReveal] = useState(0);
  const [sheet, setSheet] = useState(false);

  return (
    <div className="flex flex-col gap-s7">
      <div>
        <h3 className="mb-s3 text-subheading">Navigation glide, 300 ms</h3>
        <nav aria-label="Demo" className="flex flex-wrap gap-s2 rounded-card bg-navy p-s4">
          {items.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={active === item}
              onClick={() => setActive(item)}
              className={cn("relative min-h-target px-s5 text-label transition-colors", active === item ? "font-semibold text-on-navy" : "text-on-navy-2 hover:text-on-navy")}
            >
              {active === item ? (
                <motion.span
                  layoutId="demo-glide"
                  className="absolute inset-x-0 inset-y-s1 rounded-chip border border-teal-on-navy"
                  transition={{ duration: reduce ? 0 : motionV4.glide, ease: ease.inOut }}
                />
              ) : null}
              {item}
            </button>
          ))}
        </nav>
      </div>

      <div>
        <h3 className="mb-s3 text-subheading">Reveal: fade and 16px rise, 60 ms stagger</h3>
        <button type="button" className={button} onClick={() => setReveal((n) => n + 1)}>
          Play reveal
        </button>
        <ul key={reveal} className="mt-s4 grid gap-s3 sm:grid-cols-4">
          {["First", "Second", "Third", "Fourth"].map((label, i) => (
            <motion.li
              key={label}
              initial={{ opacity: 0, y: reduce ? 0 : motionV4.rise }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: motionV4.reveal, ease: ease.out, delay: i * motionV4.stagger }}
              className="rounded-card border border-rule bg-surface p-s4 shadow-card"
            >
              {label}
            </motion.li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="mb-s3 text-subheading">Project sheet rise, 420 ms</h3>
        <button type="button" className={button} onClick={() => setSheet((open) => !open)} aria-expanded={sheet}>
          {sheet ? "Close sheet" : "Open sheet"}
        </button>
        <div className="mt-s4 h-40 overflow-hidden rounded-card bg-sunken">
          <motion.div
            initial={false}
            animate={reduce ? { opacity: sheet ? 1 : 0 } : { y: sheet ? 0 : "100%", opacity: 1 }}
            transition={{ duration: motionV4.slow, ease: ease.drawer }}
            className="h-full rounded-card border border-rule bg-surface p-s5"
            inert={!sheet}
          >
            The sheet content.
          </motion.div>
        </div>
      </div>

      <div>
        <h3 className="mb-s3 text-subheading">Count up, 900 ms, once</h3>
        <CountUp to={20} />
      </div>
    </div>
  );
}
