import { techIconFor } from "@/components/ui/tech-icons";
import { cn } from "@/lib/cn";

/** Two letters for a technology without a mark: the first letters of its first two words, or its first two letters. */
export function monogram(name: string) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : (words[0] ?? name).slice(0, 2);
  return letters.toUpperCase();
}

/**
 * A technology logo, always monochrome in the current text colour (Addendum 02 section 2, row 4: brand colour never
 * appears at rest). It is the Simple Icons mark when one exists, an uploaded image when the admin attached one,
 * otherwise a monogram in a square outline. The name is shown beside it by `TechLogo`, or use `TechMark` alone.
 */
export function TechMark({ name, logoUrl, size = 20, className }: { name: string; logoUrl?: string | null; size?: number; className?: string }) {
  const icon = techIconFor(name);
  if (logoUrl) {
    // A mask keeps an uploaded logo monochrome in the current colour. The image is decorative.
    return (
      <span
        aria-hidden="true"
        className={cn("inline-block shrink-0 bg-current", className)}
        style={{ width: size, height: size, mask: `url(${logoUrl}) center / contain no-repeat`, WebkitMask: `url(${logoUrl}) center / contain no-repeat` }}
      />
    );
  }
  if (icon) {
    return (
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={size} height={size} fill="currentColor" className={cn("shrink-0", className)}>
        <path d={icon.path} />
      </svg>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn("inline-grid shrink-0 place-items-center border border-control text-label leading-none", className)}
      style={{ width: size, height: size, fontSize: Math.max(9, Math.round(size * 0.42)) }}
    >
      {monogram(name)}
    </span>
  );
}

export function TechLogo({ name, logoUrl, className }: { name: string; logoUrl?: string | null; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-s2 text-small text-ink-2", className)}>
      <TechMark name={name} logoUrl={logoUrl} />
      {name}
    </span>
  );
}
