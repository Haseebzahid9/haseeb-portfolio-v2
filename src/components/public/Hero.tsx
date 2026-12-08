import type { CSSProperties } from "react";
import { Button } from "@/components/public/Button";
import { HeroSeen } from "@/components/public/HeroSeen";
import { PortraitDrawing } from "@/components/public/PortraitDrawing";
import { SocialLinks } from "@/components/public/SocialLinks";
import { CountUp } from "@/components/ui/Indicators";
import { availabilityLine, type Counts } from "@/lib/format";
import { socialLinks } from "@/lib/layout-content";
import { siteImageUrl } from "@/lib/media";
import type { PublicSettings } from "@/lib/schemas/settings";
import { site } from "@/lib/site";

const step = (index: number) => ({ "--hero-step": index }) as CSSProperties;

type Recent = { role: string; organisation: string } | undefined;

/** The navy card under the portrait: the latest role and three counts, all read from the database. */
function NowCard({ recent, counts, place }: { recent: Recent; counts: Counts; place?: string }) {
  const stats = [
    { value: counts.projects, label: "projects" },
    { value: counts.technologies, label: "technologies" },
    { value: counts.internships, label: "internships" },
  ].filter((stat) => stat.value > 0);
  if (!recent && !stats.length) return null;
  return (
    <div className="hero-step relative mx-auto -mt-s6 max-w-96 rounded-card bg-navy p-s5 text-on-navy shadow-card" style={step(3)}>
      {place ? <p className="mb-s3 text-label text-on-navy-2">{place}</p> : null}
      {recent ? (
        <p className="text-small">
          <span className="block text-label text-teal-on-navy">Most recently</span>
          {recent.role} at {recent.organisation}
        </p>
      ) : null}
      {stats.length ? (
        <ul className="mt-s4 flex justify-between gap-s4 border-t border-navy-rule pt-s4">
          {stats.map((stat) => (
            <li key={stat.label}>
              <span className="block font-mono text-metric">
                <CountUp value={stat.value} label={stat.label} />
              </span>
              <span aria-hidden="true" className="text-label text-on-navy-2">
                {stat.label}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/**
 * Name once, then the statement (Addendum 03 sections 4 and 7, FR-002, FR-003). Anything the owner has not supplied
 * is left out. The text comes first on small screens so the actions stay in the first view.
 */
export function Hero({ settings, counts, recent }: { settings: PublicSettings; counts: Counts; recent?: Recent }) {
  const identity = settings.identity;
  const name = identity?.displayName ?? site.name;
  const availability = availabilityLine(settings.availability);
  const links = socialLinks(settings).filter((item) => item.platform === "github" || item.platform === "linkedin");
  return (
    <section id="top" aria-labelledby="statement" className="container-page pt-s6 pb-s7 md:pt-s7 lg:py-s8">
      <HeroSeen />
      <div className="grid gap-y-s7 lg:grid-cols-12 lg:items-center lg:gap-x-s5">
        <div className="lg:col-span-7">
          {availability ? (
            <p className="hero-step inline-flex items-baseline gap-s2 rounded-chip border border-rule bg-surface px-s4 py-s2 text-small text-ink-2" style={step(0)}>
              {/* vibe-ignore: the availability dot is a deliberate small round mark (Addendum 02 section 5.3) */}
              <span aria-hidden="true" className="size-s2 shrink-0 rounded-full bg-success" />
              {availability}
            </p>
          ) : null}
          <h1 id="statement" className="hero-step mt-s4 text-display" style={step(1)} translate="no">
            {name}
          </h1>
          {identity?.roleStatement ? (
            <p className="hero-step mt-s3 max-w-reading font-display text-heading" style={step(1)}>
              {identity.roleStatement}
            </p>
          ) : null}
          {identity?.heroIntro ? (
            <p className="hero-step mt-s4 max-w-reading text-lead text-ink-2" style={step(2)}>
              {identity.heroIntro}
            </p>
          ) : null}
          <div className="hero-step mt-s5 flex gap-s3 max-[380px]:flex-col" style={step(3)}>
            <Button href="#projects">See my projects</Button>
            <Button variant="outline" href="/resume/download" download>
              Download CV
            </Button>
          </div>
          <div className="hero-step mt-s4" style={step(3)}>
            <SocialLinks items={links} />
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="hero-portrait">
            {/* One label on the drawing; the second one (the location) sits in the card that overlaps its lower edge. */}
            <PortraitDrawing name={name} src={settings.portrait ? siteImageUrl(settings.portrait.base) : undefined} labels={(settings.hero_labels?.items ?? []).slice(0, 1).map((item) => item.text)} />
          </div>
          <NowCard recent={recent} counts={counts} place={settings.hero_labels?.items[1]?.text} />
        </div>
      </div>
    </section>
  );
}
