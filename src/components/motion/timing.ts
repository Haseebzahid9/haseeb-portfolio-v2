/**
 * Motion values shared by the primitives. They mirror --dur-* and --ease-out in tokens.css (the motion library takes
 * numbers, not CSS variables). Curves: ease-out for things that appear or answer a press, ease-in-out for things that
 * move across the screen. Never linear, never a spring that overshoots.
 */
export const duration = { press: 0.1, fast: 0.16, base: 0.22, reveal: 0.32 } as const;
/** Redesign v4. Same numbers as the --dur-* tokens of the same name. Reduced motion: keep opacity, drop movement. */
export const motionV4 = { press: 0.16, hover: 0.2, reveal: 0.32, glide: 0.3, slow: 0.42, count: 0.9, stagger: 0.06, rise: 16 } as const;
export const ease = {
  drawer: [0.32, 0.72, 0, 1],
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
} as const;
