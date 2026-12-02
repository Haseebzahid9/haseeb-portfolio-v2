import type { Metadata } from "next";
import { ContactChannels } from "@/components/public/ContactChannels";
import { Tbd } from "@/components/public/Tbd";
import { getSettings } from "@/server/content";

export const metadata: Metadata = { title: "Contact", description: "Ways to get in touch." };

/** Direct channels only. The message form and its privacy note are built in Phase 6 (FR-031, NFR-042). */
export default async function ContactPage() {
  const settings = await getSettings();
  return (
    <div className="container-page pt-s7 pb-s8 md:pt-s9 lg:pb-s9">
      <div className="grid gap-s7 lg:grid-cols-12 lg:gap-x-s5">
        <div className="lg:col-span-5">
          <h1 className="text-title">Contact</h1>
          <div className="mt-s6">
            <ContactChannels settings={settings} />
          </div>
        </div>
        <p className="max-w-form lg:col-span-6 lg:col-start-7">
          <Tbd>The message form is not available yet</Tbd>
        </p>
      </div>
    </div>
  );
}
