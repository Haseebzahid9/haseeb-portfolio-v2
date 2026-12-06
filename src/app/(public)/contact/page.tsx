import type { Metadata } from "next";
import { ContactSection } from "@/components/public/ContactSection";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/server/content";

export const metadata: Metadata = pageMetadata({
  title: "Contact Haseeb Raza",
  description: "Email, LinkedIn or a short message for internships, junior roles or project enquiries.",
  path: "/contact",
});

/** The same contact section as the home page, with the privacy note (Addendum 01 section 4, NFR-042). */
export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="pt-s7 pb-s8 md:pt-s9 lg:pb-s9">
      <ContactSection settings={settings} headingLevel="h1" privacy />
    </div>
  );
}
