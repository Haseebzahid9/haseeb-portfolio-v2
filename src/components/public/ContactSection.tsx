import { CopyEmail } from "@/components/public/CopyEmail";
import { SocialLinks } from "@/components/public/SocialLinks";
import { Tbd } from "@/components/public/Tbd";
import { socialLinks } from "@/lib/layout-content";
import type { PublicSettings } from "@/lib/schemas/settings";

/**
 * Contact, shared by the home page and /contact (FR-009, FR-119): channels on columns 1 to 5, the form on
 * 7 to 12. The form and its endpoint are built in Phase 6, so its place is marked until then.
 */
export function ContactSection({
  settings,
  headingLevel: Heading,
  privacy = false,
}: {
  settings: PublicSettings;
  headingLevel: "h1" | "h2";
  privacy?: boolean;
}) {
  const { contact } = settings;
  return (
    <section id="contact" aria-labelledby="contact-heading" className="container-page">
      <div className="grid gap-s7 lg:grid-cols-12 lg:gap-x-s5">
        <div className="flex min-w-0 flex-col gap-s5 lg:col-span-5">
          <Heading id="contact-heading" className={Heading === "h1" ? "text-title" : "text-heading"}>
            Contact
          </Heading>
          <p className="text-body-long">{contact?.sentence ?? <Tbd>One sentence on how to reach you</Tbd>}</p>
          {contact?.publicEmail ? (
            <CopyEmail email={contact.publicEmail} />
          ) : (
            <p className="text-subheading">
              <Tbd>Public email address</Tbd>
            </p>
          )}
          {contact?.replyTimeText ? <p className="text-body text-ink-2">{contact.replyTimeText}</p> : null}
          <SocialLinks items={socialLinks(settings)} />
          {privacy ? (
            <p className="max-w-reading text-small text-ink-2">
              {settings.privacy?.contactNote ?? <Tbd>Privacy note for the contact form</Tbd>}
            </p>
          ) : null}
        </div>
        <p className="max-w-form lg:col-span-6 lg:col-start-7">
          <Tbd>The message form is not available yet. Please use email</Tbd>
        </p>
      </div>
    </section>
  );
}
