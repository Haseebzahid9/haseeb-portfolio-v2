"use client";

import { useRef } from "react";
import { Button } from "@/components/public/Button";
import { imageSrcSet, imageUrl } from "@/lib/media";

/** The View button on a certificate and the enlarged image it opens (Addendum 02 section 5.8). */
export function CertificateImage({ name, image }: { name: string; image: { base: string; width: number; height: number; alt: string } }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div>
      <Button variant="outline" onClick={() => dialog.current?.showModal()}>
        View<span className="sr-only">: {name}</span>
      </Button>
      <dialog
        ref={dialog}
        aria-label={name}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        className="m-auto max-h-[90dvh] w-[min(60rem,calc(100vw-var(--spacing-s6)))] rounded-card border border-rule bg-surface p-s4 backdrop:bg-navy/60"
      >
        <div className="flex justify-end">
          <Button variant="text" onClick={() => dialog.current?.close()}>
            Close
          </Button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- Stored derivatives with their own srcset. */}
        <img
          src={imageUrl(image.base, 1280, "site")}
          srcSet={imageSrcSet(image.base, image.width, "site")}
          sizes="(min-width: 1000px) 60rem, 100vw"
          width={image.width}
          height={image.height}
          alt={image.alt}
          loading="lazy"
          className="h-auto w-full"
        />
      </dialog>
    </div>
  );
}
