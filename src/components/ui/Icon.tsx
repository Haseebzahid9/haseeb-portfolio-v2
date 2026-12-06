import type { Icon as PhosphorIcon, IconWeight } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

/**
 * One wrapper for every interface icon (Phosphor). Two sizes only: 20 px in the light weight for navigation and
 * controls, 16 px in the regular weight inline with text. Always decorative; the control around it carries the label.
 */
const sizes = {
  control: { px: 20, weight: "light" as IconWeight },
  inline: { px: 16, weight: "regular" as IconWeight },
};

export function Icon({
  icon: Glyph,
  size = "control",
  className,
}: {
  icon: PhosphorIcon;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const { px, weight } = sizes[size];
  return <Glyph aria-hidden="true" size={px} weight={weight} className={cn("shrink-0", className)} />;
}
