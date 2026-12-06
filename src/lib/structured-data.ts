import { absoluteUrl } from "@/lib/seo";
import type { PublicSettings } from "@/lib/schemas/settings";

/** schema.org Person from verified settings only. Unknown facts are left out, never guessed (FR-095). */
export function personLd(settings: PublicSettings) {
  const identity = settings.identity;
  const sameAs = (settings.social?.items ?? [])
    .filter((item) => item.visible && item.url.startsWith("https://"))
    .map((item) => item.url);
  return {
    "@type": "Person",
    "@id": `${absoluteUrl("/")}#person`,
    name: identity?.displayName ?? "Haseeb Raza",
    url: absoluteUrl("/"),
    ...(identity?.roleStatement ? { description: identity.roleStatement } : {}),
    ...(identity?.institution ? { alumniOf: { "@type": "CollegeOrUniversity", name: identity.institution } } : {}),
    ...(identity?.location ? { homeLocation: { "@type": "Place", name: identity.location } } : {}),
    ...(settings.contact?.publicEmail ? { email: `mailto:${settings.contact.publicEmail}` } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
