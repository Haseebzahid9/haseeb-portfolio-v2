import { siteImageUrl } from "@/lib/media";
import type { CSSProperties } from "react";
import { Button } from "@/components/public/Button";
import { HeroSeen } from "@/components/public/HeroSeen";
import { PortraitDrawing } from "@/components/public/PortraitDrawing";
import { SocialLinks } from "@/components/public/SocialLinks";
import { availabilityLine, countsSentence, type Counts } from "@/lib/format";
import { socialLinks } from "@/lib/layout-content";
import type { PublicSettings } from "@/lib/schemas/settings";
import { site } from "@/lib/site";

const step = (index: number) => ({ "--hero-step": index }) as CSSProperties;

/**
 * Two columns: the statement, then the portrait drawing (Addendum 02 section 5.3, FR-002, FR-003). Anything the owner
 * has not supplied is left out. The text comes first on small screens so the actions stay in the first view.
 */
export function Hero({ settings, counts }: { settings: PublicSettings; counts: Counts }) {
  const identity = settings.identity;
  const name = identity?.displayName ?? site.name;
  const availability = availabilityLine(settings.availability);
  const sentence = countsSentence(counts);
  return (
    <section id="top" aria-labelledby="statement" className="container-page pt-s6 pb-s8 md:pt-s8 lg:py-s9">
      <HeroSeen />
      <div className="grid gap-y-s7 lg:grid-cols-12 lg:items-center lg:gap-x-s5">
        <div className="lg:col-span-7">
          {availability ? (
            <p className="hero-step flex items-baseline gap-s2 text-small text-ink-2" style={step(0)}>
              {/* vibe-ignore: the availability dot is a deliberate small round mark (Addendum 02 section 5.3) */}
              <span aria-hidden="true" className="size-s2 shrink-0 rounded-full bg-success" />
              {availability}
            </p>
          ) : null}
          {identity?.roleStatement ? (
            <p className="hero-step mt-s4 text-subheading" style={step(0)} translate="no">
              {name}
            </p>
          ) : null}
          <h1 id="statement" className="hero-step mt-s2 text-display" style={step(1)}>
            {identity?.roleStatement ?? name}
          </h1>
          {identity?.heroIntro ? (
            <p className="hero-step mt-s4 max-w-reading text-lead text-ink-2" style={step(2)}>
              {identity.heroIntro}
            </p>
          ) : null}
          <div className="hero-step mt-s5 flex gap-s3 max-[380px]:flex-col" style={step(3)}>
            <Button href="#projects">View projects</Button>
            <Button variant="outline" href="/resume/download" download>
              Download CV
            </Button>
          </div>
          <div className="hero-step mt-s4" style={step(3)}>
            <SocialLinks items={socialLinks(settings)} />
            {sentence ? <p className="mt-s3 text-small text-ink-2">{sentence}</p> : null}
          </div>
        </div>
        <div className="lg:col-span-5">
          <PortraitDrawing name={name} src={settings.portrait ? siteImageUrl(settings.portrait.base) : undefined} labels={(settings.hero_labels?.items ?? []).map((item) => item.text)} />
        </div>
      </div>
    </section>
  );
}
