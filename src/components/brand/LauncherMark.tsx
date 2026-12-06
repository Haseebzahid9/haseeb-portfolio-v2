import { Logo } from "@/components/brand/Logo";

/**
 * The face of the AI guide launcher (Addendum 02 section 5.9): a 56 px navy disc with the H on it. No sparkle icon.
 * It is only the picture; the launcher button in Task 16 wraps it and supplies the label and focus behaviour.
 */
export function LauncherMark() {
  // vibe-ignore: the guide launcher is one of the three places a round shape is allowed (Addendum 02 section 2, row 9)
  return (
    <span aria-hidden="true" className="grid place-items-center rounded-full bg-ink" style={{ width: 56, height: 56 }}>
      <Logo tone="on-navy" size={28} />
    </span>
  );
}
