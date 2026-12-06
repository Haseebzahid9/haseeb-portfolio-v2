"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";

/**
 * A thumbnail button that opens the full image in a dialog. The caller supplies the alt text, which is also the
 * dialog title. Plain img elements are used because the sources are signed storage URLs of unknown size.
 */
export function Lightbox({ src, alt, thumbSrc, caption }: { src: string; alt: string; thumbSrc?: string; caption?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="block w-full border border-rule hover:border-ink">
        {/* eslint-disable-next-line @next/next/no-img-element -- storage URL of unknown size */}
        <img src={thumbSrc ?? src} alt={alt} className="block h-auto w-full" />
        <span className="sr-only">Enlarge image</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={alt} variant="sheet">
        {/* eslint-disable-next-line @next/next/no-img-element -- storage URL of unknown size */}
        <img src={src} alt={alt} className="block h-auto w-full" />
        {caption ? <p className="mt-s3 text-small text-ink-2">{caption}</p> : null}
      </Dialog>
    </>
  );
}
