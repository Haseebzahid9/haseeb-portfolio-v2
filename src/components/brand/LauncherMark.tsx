import { Logo } from "@/components/brand/Logo";

/**
 * The face of the AI guide launcher (Addendum 02 section 5.9): the 56 px logo disc. No sparkle icon. It is only the
 * picture; the launcher button in Task 18 wraps it and supplies the label and focus behaviour.
 */
export function LauncherMark() {
  return (
    <span aria-hidden="true" className="inline-flex">
      <Logo size={56} />
    </span>
  );
}
