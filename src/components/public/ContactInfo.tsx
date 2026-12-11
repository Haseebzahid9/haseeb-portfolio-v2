import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";
import { Clock } from "@phosphor-icons/react/dist/ssr/Clock";
import { MapPin } from "@phosphor-icons/react/dist/ssr/MapPin";
import type { ReactNode } from "react";
import { CopyEmail } from "@/components/public/CopyEmail";
import { LocalTime } from "@/components/public/LocalTime";
import { SocialCircles } from "@/components/public/SocialLinks";
import { Icon } from "@/components/ui/Icon";
import { availabilityLine } from "@/lib/format";
import { socialLinks } from "@/lib/layout-content";
import type { PublicSettings } from "@/lib/schemas/settings";

/** One line of facts: a round icon, a small label and the value. */
function Row({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex items-start gap-s4">
      <span aria-hidden="true" className="inline-grid size-icon shrink-0 place-items-center rounded-chip bg-accent-wash text-accent-strong">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-label font-semibold text-accent-strong">{label}</p>
        <div className="mt-s1 text-body font-medium">{children}</div>
      </div>
    </li>
  );
}

/** The left card: how to reach him, read from the owner's settings. Nothing here is typed in by hand. */
export function ContactInfo({
  settings,
  headingLevel: Heading,
}: {
  settings: PublicSettings;
  headingLevel: "h1" | "h2";
}) {
  const { contact } = settings;
  const location = settings.footer?.locationLine ?? settings.identity?.location;
  const availability = availabilityLine(settings.availability);
  const profiles = socialLinks(settings).filter((item) => item.platform !== "email");
  return (
    <div className="flex flex-col gap-s6">
      <div>
        <Heading id="contact-heading" className="text-heading">
          {settings.footer?.heading ?? "Let’s build something together"}
        </Heading>
        {contact?.sentence ? <p className="mt-s3 text-body text-ink-2">{contact.sentence}</p> : null}
      </div>
      <ul className="flex flex-col gap-s5">
        {contact?.publicEmail ? (
          <Row icon={<Icon icon={EnvelopeSimple} />} label="Email">
            <CopyEmail email={contact.publicEmail} short />
          </Row>
        ) : null}
        {location ? (
          <Row icon={<Icon icon={MapPin} />} label="Location">
            <p>{location}</p>
            <LocalTime />
          </Row>
        ) : null}
        {availability ? (
          <Row icon={<Icon icon={Clock} />} label="Availability">
            <p className="flex items-start gap-s2">
              {/* vibe-ignore: the availability dot is a deliberate small round mark (Addendum 02 section 5.3) */}
              <span aria-hidden="true" className="mt-s2 size-s2 shrink-0 rounded-full bg-success" />
              <span>{availability}</span>
            </p>
            {contact?.replyTimeText ? <p className="text-small font-normal text-ink-2">{contact.replyTimeText}</p> : null}
          </Row>
        ) : null}
      </ul>
      <SocialCircles items={profiles} cv={settings.footer?.showCvLink ?? true} />
    </div>
  );
}