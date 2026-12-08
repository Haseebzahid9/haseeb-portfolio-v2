import Link from "next/link";
import { ContactForm } from "@/components/public/ContactForm";
import { CopyEmail } from "@/components/public/CopyEmail";
import { SocialLinks } from "@/components/public/SocialLinks";
import { socialLinks } from "@/lib/layout-content";
import type { PublicSettings } from "@/lib/schemas/settings";

/**
 * Contact on navy, shared by the home page and /contact (Addendum 02 section 5.9, FR-009, FR-119): channels on
 * columns 1 to 5, the form on a surface panel on 7 to 12 (FR-031).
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
  const note = settings.privacy?.contactNote;
  return (
    <section id="contact" aria-labelledby="contact-heading" className="bg-navy text-on-navy">
      <div className="container-page grid gap-s7 py-s8 lg:grid-cols-12 lg:gap-x-s5 lg:py-s9">
        <div className="flex min-w-0 flex-col gap-s5 lg:col-span-5">
          <Heading id="contact-heading" className={Heading === "h1" ? "text-title" : "text-heading"}>
            Contact
          </Heading>
          {contact?.sentence ? <p className="text-body-long">{contact.sentence}</p> : null}
          {contact?.publicEmail ? <CopyEmail email={contact.publicEmail} tone="on-navy" /> : null}
          {contact?.replyTimeText ? <p className="text-body text-on-navy-2">{contact.replyTimeText}</p> : null}
          {/* The address is already above, so the list holds the profiles only. */}
          <SocialLinks tone="on-navy" items={socialLinks(settings).filter((item) => item.platform !== "email")} />
          {privacy ? (
            <p className="max-w-reading text-small text-on-navy-2">
              {note ? `${note} ` : null}
              <Link href="/privacy" className="underline underline-offset-4 hover:text-teal-on-navy">
                Read the privacy page
              </Link>
            </p>
          ) : null}
        </div>
        <div className="min-w-0 self-start rounded-card bg-surface p-s5 text-ink lg:col-span-6 lg:col-start-7 lg:p-s6">
          <ContactForm email={contact?.publicEmail} replyTimeText={contact?.replyTimeText} />
        </div>
      </div>
    </section>
  );
}
