import Link from "next/link";
import { ContactForm } from "@/components/public/ContactForm";
import { ContactInfo } from "@/components/public/ContactInfo";
import type { PublicSettings } from "@/lib/schemas/settings";

/**
 * Contact on navy, shared by the home page and /contact (Addendum 02 section 5.9, FR-009, FR-119): one card split in
 * two, the channels on the left and the form on the right (FR-031). It owns the main call to action, so the footer
 * does not repeat the headline or the email. On /contact the two halves rise into place once; elsewhere they are still.
 */
export function ContactSection({
  settings,
  headingLevel,
  privacy = false,
}: {
  settings: PublicSettings;
  headingLevel: "h1" | "h2";
  privacy?: boolean;
}) {
  const { contact } = settings;
  const note = settings.privacy?.contactNote;
  const rise = headingLevel === "h1";
  return (
    <section id="contact" aria-labelledby="contact-heading" className="relative overflow-hidden bg-navy text-on-navy">
      {/* A flat wave behind the card. Decoration only, hidden on phones. */}
      <svg
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-3/5 w-full text-teal-on-navy opacity-15 md:block"
      >
        <path fill="currentColor" d="M0 224C240 160 480 288 720 224C960 160 1200 96 1440 176V320H0Z" />
      </svg>
      <div className="container-page relative py-s8 lg:py-s9">
        <div className="mx-auto grid max-w-contact overflow-hidden rounded-card bg-surface text-ink shadow-card-hover md:grid-cols-2">
          <div className={`min-w-0 p-s5 md:p-s6 ${rise ? "contact-rise" : ""}`} style={{ "--i": 0 } as React.CSSProperties}>
            <ContactInfo settings={settings} headingLevel={headingLevel} />
          </div>
          <div className={`min-w-0 bg-sunken p-s5 md:p-s6 ${rise ? "contact-rise" : ""}`} style={{ "--i": 1 } as React.CSSProperties}>
            <ContactForm email={contact?.publicEmail} replyTimeText={contact?.replyTimeText} headingLevel={rise ? "h2" : "h3"} />
          </div>
        </div>
        {privacy ? (
          <p className="mx-auto mt-s5 max-w-contact text-small text-on-navy-2">
            {note ? `${note} ` : null}
            <Link href="/privacy" className="underline underline-offset-4 hover:text-teal-on-navy">
              Read the privacy page
            </Link>
          </p>
        ) : null}
      </div>
    </section>
  );
}