import type { Metadata } from "next";
import { Notice } from "@/components/public/Notice";
import { PublicShell } from "@/components/public/PublicShell";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PublicShell>
      <Notice title="This page doesn't exist." />
    </PublicShell>
  );
}
