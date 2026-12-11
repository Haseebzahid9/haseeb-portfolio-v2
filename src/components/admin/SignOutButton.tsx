"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/public/Button";

export function SignOutButton({ tone }: { tone?: "default" | "on-navy" } = {}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    await fetch("/api/v1/admin/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/haseebali1977/login");
    router.refresh();
  }
  return (
    <Button variant="text" tone={tone} onClick={signOut} loading={busy}>
      Sign out
    </Button>
  );
}
