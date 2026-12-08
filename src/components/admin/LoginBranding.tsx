"use client";

import type { PointerEvent, ReactNode } from "react";

export function LoginBranding({ children }: { children: ReactNode }) {
  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (
      event.pointerType !== "mouse" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty("--login-parallax-x", `${(horizontal * 1.2).toFixed(2)}%`);
    event.currentTarget.style.setProperty("--login-parallax-y", `${(vertical * 1.2).toFixed(2)}%`);
  }

  function resetPointerPosition(event: PointerEvent<HTMLElement>) {
    event.currentTarget.style.setProperty("--login-parallax-x", "0%");
    event.currentTarget.style.setProperty("--login-parallax-y", "0%");
  }

  return (
    <section
      className="admin-login-branding"
      aria-labelledby="admin-login-brand-heading"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointerPosition}
    >
      {children}
    </section>
  );
}
