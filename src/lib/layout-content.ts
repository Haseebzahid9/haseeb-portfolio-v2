import { navKeys, sectionKeys, type NavKey, type PublicSettings, type SectionKey } from "@/lib/schemas/settings";

/** Navigation targets are fixed in code; labels, order and visibility are the owner's (FR-111). */
const navTargets: Record<NavKey, string> = {
  home: "/",
  about: "/about",
  projects: "/projects",
  experience: "/#experience",
  certificates: "/#certificates",
  resume: "/resume",
  contact: "/#contact",
};

export const defaultNavLabels: Record<NavKey, string> = {
  home: "Home",
  about: "About",
  projects: "Projects",
  experience: "Experience",
  certificates: "Certificates",
  resume: "Resume",
  contact: "Contact",
};

export const defaultSectionHeadings: Record<SectionKey, string> = {
  projects: "Projects",
  about: "About",
  experience: "Experience",
  education: "Education",
  technologies: "Technologies",
  certificates: "Certificates",
  currently: "Currently exploring",
};

export type NavItem = { key: NavKey; label: string; href: string };
export type HomeSection = { key: SectionKey; heading: string; intro?: string };

/** Visible home sections in the owner's order (FR-121). Sections missing from the setting keep their default. */
export function homeSections(settings: PublicSettings): HomeSection[] {
  const saved = settings.home_sections;
  const order = [...new Set([...(saved?.order ?? []), ...sectionKeys])];
  return order.flatMap((key) => {
    const section = saved?.sections[key];
    if (section && !section.visible) return [];
    return [{ key, heading: section?.heading ?? defaultSectionHeadings[key], intro: section?.intro }];
  });
}

/** Visible navigation items. A link to a home section that is hidden is dropped with it. */
export function navItems(settings: PublicSettings): NavItem[] {
  const saved =
    settings.navigation?.items ?? navKeys.map((key) => ({ key, label: defaultNavLabels[key], visible: true }));
  const shown = new Set<string>(homeSections(settings).map((s) => s.key));
  return saved
    .filter((item) => item.visible)
    .filter((item) => (item.key === "experience" || item.key === "certificates" ? shown.has(item.key) : true))
    .map(({ key, label }) => ({ key, label, href: navTargets[key] }));
}

export const socialLinks = (settings: PublicSettings) => (settings.social?.items ?? []).filter((item) => item.visible);
