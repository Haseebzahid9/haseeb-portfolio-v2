/**
 * Motion values shared by the primitives. They mirror --dur-* and --ease-out in tokens.css (the motion library takes
 * numbers, not CSS variables). Curves: ease-out for things that appear or answer a press, ease-in-out for things that
 * move across the screen. Never linear, never a spring that overshoots.
 */
export const duration = { press: 0.1, fast: 0.16, base: 0.22, reveal: 0.32 } as const;
export const ease = {
  out: [0.23, 1, 0.32, 1],
  inOut: [0.77, 0, 0.175, 1],
} as const;
