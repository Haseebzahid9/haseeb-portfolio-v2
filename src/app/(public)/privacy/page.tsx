import type { Metadata } from "next";
import { LegalPage } from "@/components/public/LegalPage";
import { TrackingOptOut } from "@/components/public/TrackingOptOut";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/server/content";

export const metadata: Metadata = pageMetadata({
  title: "Privacy on Haseeb Raza's site",
  description: "What this site records about the contact form and visits, and how to turn visit statistics off.",
  path: "/privacy",
});

export default async function PrivacyPage() {
  const { privacy } = await getSettings();
  return (
    <LegalPage title="Privacy" body={privacy?.bodyMd} updatedAt={privacy?.updatedAt}>
      <TrackingOptOut />
    </LegalPage>
  );
}
