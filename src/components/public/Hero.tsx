import type { CSSProperties } from "react";
import { Button } from "@/components/public/Button";
import { HeroSeen } from "@/components/public/HeroSeen";
import { SocialLinks } from "@/components/public/SocialLinks";
import { SpecBlock } from "@/components/public/SpecBlock";
import { Fact, Tbd } from "@/components/public/Tbd";
import { statusItems } from "@/lib/format";
import { socialLinks } from "@/lib/layout-content";
import type { PublicSettings } from "@/lib/schemas/settings";
import { site } from "@/lib/site";

const step = (index: number) => ({ "--hero-step": index }) as CSSProperties;

/** Statement and status column (Addendum 01 section 3, FR-002, FR-003). No eyebrow label above the statement. */
export function Hero({ settings }: { settings: PublicSettings }) {
  const identity = settings.identity;
  const links = socialLinks(settings).filter((item) => item.platform !== "email");
  return (
    <section id="top" aria-labelledby="statement" className="container-page pt-s7 md:pt-s9 lg:pt-s10">
      <HeroSeen />
      <div className="grid gap-y-s6 lg:grid-cols-12 lg:gap-x-s5">
        <div className="lg:col-span-8">
          <h1 id="statement" className="hero-step text-display" style={step(0)}>
            {identity?.roleStatement ?? <Tbd>Hero statement</Tbd>}
          </h1>
          <p className="hero-step mt-s4 text-subheading" style={step(1)} translate="no">
            {identity?.displayName ?? site.name}
          </p>
          <p className="hero-step mt-s2 max-w-reading text-lead text-ink-2" style={step(1)}>
            {identity?.heroIntro ?? <Tbd>A short paragraph that introduces you</Tbd>}
          </p>
          <div className="hero-step mt-s5 flex gap-s3 max-[380px]:flex-col" style={step(2)}>
            <Button href="#projects">View projects</Button>
            <Button variant="secondary" href="#contact">
              Contact
            </Button>
          </div>
        </div>
        <div className="hero-step lg:col-span-3 lg:col-start-10" style={step(3)}>
          <SpecBlock
            className="md:grid-cols-[max-content_1fr_max-content_1fr] lg:grid-cols-[max-content_1fr]"
            items={statusItems(settings).map(({ term, value }) => ({
              term,
              value: <Fact value={value} />,
              numeric: term === "Graduating",
            }))}
          />
          <SocialLinks items={links} cv className="mt-s4" />
        </div>
      </div>
    </section>
  );
}
