"use client";

import { LayoutGroup, MotionConfig, motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { ease, duration } from "@/components/motion/timing";

/**
 * Helpers for the project sheet (Task 7): a plate's media frame and the sheet's media frame share a layout id, so the
 * frame grows from the plate into the sheet. Motion animates the frame with transform only. With reduced motion the
 * sheet simply appears.
 */
export function SheetMotionRoot({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: duration.base, ease: ease.inOut }}>
      <LayoutGroup>{children}</LayoutGroup>
    </MotionConfig>
  );
}

/** A frame that takes part in the shared transition. Give the plate and the sheet the same `id`. */
export function SharedFrame({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const reduced = useReducedMotion();
  return (
    <motion.div layoutId={reduced ? undefined : `frame-${id}`} className={className}>
      {children}
    </motion.div>
  );
}
