"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/public/Button";

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function signOut() {
    setBusy(true);
    await fetch("/api/v1/admin/auth/logout", { method: "POST" }).catch(() => undefined);
    router.replace("/admin/login");
    router.refresh();
  }
  return (
    <Button variant="quiet" onClick={signOut} loading={busy}>
      Sign out
    </Button>
  );
}
