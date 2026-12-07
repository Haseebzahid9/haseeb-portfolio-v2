import type { Metadata } from "next";
import { LegalPage } from "@/components/public/LegalPage";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/server/content";

export const metadata: Metadata = pageMetadata({
  title: "Terms for Haseeb Raza's site",
  description: "The terms for reading this portfolio and using its contact form.",
  path: "/terms",
});

export default async function TermsPage() {
  const { terms } = await getSettings();
  return <LegalPage title="Terms" body={terms?.bodyMd} updatedAt={terms?.updatedAt} />;
}
