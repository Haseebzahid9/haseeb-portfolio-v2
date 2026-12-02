import type { CSSProperties } from "react";
import { Button } from "@/components/public/Button";
import { HeroSeen } from "@/components/public/HeroSeen";
import { SpecBlock } from "@/components/public/SpecBlock";
import { Fact, Tbd } from "@/components/public/Tbd";
import { statusItems } from "@/lib/format";
import type { PublicSettings } from "@/lib/schemas/settings";

const step = (index: number) => ({ "--hero-step": index }) as CSSProperties;

/** Plain statement and status column (UI_UX 8.2, FR-002, FR-003). No eyebrow label. */
export function Hero({ settings }: { settings: PublicSettings }) {
  const identity = settings.identity;
  return (
    <section aria-labelledby="statement" className="container-page pt-s7 md:pt-s9 lg:pt-s10">
      <HeroSeen />
      <div className="grid gap-y-s7 lg:grid-cols-12 lg:gap-x-s5">
        <div className="lg:col-span-8">
          <h1 id="statement" className="hero-step text-display" style={step(0)}>
            {identity?.roleStatement ?? <Tbd>Role statement</Tbd>}
          </h1>
          <p className="hero-step mt-s5 max-w-reading text-lead text-ink-2 lg:mt-s6" style={step(1)}>
            {identity?.supportingText ?? <Tbd>Two sentences that introduce you</Tbd>}
          </p>
          <div className="hero-step mt-s6 flex gap-s3 max-[380px]:flex-col" style={step(2)}>
            <Button href="#work">View work</Button>
            <Button variant="secondary" href="/contact">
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
        </div>
      </div>
    </section>
  );
}
