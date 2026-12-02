"use client";

import { Button } from "@/components/public/Button";
import { Notice } from "@/components/public/Notice";

export default function PublicError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <Notice title="Something went wrong on my side.">
      <Button variant="quiet" onClick={() => retry()}>
        Try again
      </Button>
    </Notice>
  );
}
