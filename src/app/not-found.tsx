import type { Metadata } from "next";
import { Notice } from "@/components/public/Notice";
import { PublicShell } from "@/components/public/PublicShell";
import { getSettings } from "@/server/content";

export const metadata: Metadata = { title: "Page not found" };

export default async function NotFound() {
  const { system_messages: messages } = await getSettings();
  return (
    <PublicShell>
      <Notice title={messages?.notFound ?? "This page doesn't exist."} />
    </PublicShell>
  );
}
