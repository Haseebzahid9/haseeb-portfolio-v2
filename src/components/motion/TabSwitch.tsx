"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { ease, duration } from "@/components/motion/timing";

/** Cross-fades the panel when its key changes. Opacity only, 160 ms, nothing moves. Plain swap with reduced motion. */
export function TabSwitch({ panelKey, children, className }: { panelKey: string; children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={panelKey}
        className={className}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.fast, ease: ease.out }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
