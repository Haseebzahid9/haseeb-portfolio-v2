import type { Metadata } from "next";
import { ContactSection } from "@/components/public/ContactSection";
import { getSettings } from "@/server/content";

export const metadata: Metadata = { title: "Contact", description: "Ways to get in touch." };

/** The same contact section as the home page, with the privacy note (Addendum 01 section 4, NFR-042). */
export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="pt-s7 pb-s8 md:pt-s9 lg:pb-s9">
      <ContactSection settings={settings} headingLevel="h1" privacy />
    </div>
  );
}
