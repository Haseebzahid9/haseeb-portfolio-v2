"use client";

import { useRef } from "react";
import { Button } from "@/components/public/Button";
import { imageSrcSet, imageUrl } from "@/lib/media";

type Picture = { base: string; width: number; height: number; alt: string };

/** The enlarged picture in a modal dialog; the variant picks the trigger on the card. */
function Viewer({ name, image, variant }: { name: string; image: Picture; variant: "button" | "thumb" }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      {variant === "button" ? (
        <Button variant="outline" onClick={() => dialog.current?.showModal()}>
          View<span className="sr-only">: {name}</span>
        </Button>
      ) : (
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          className="group block w-full overflow-hidden rounded-media border border-rule bg-accent-wash transition-colors duration-(--dur-hover) hover:border-accent"
        >
          <span className="sr-only">View the certificate: {name}</span>
          <span className="flex aspect-3/2 w-full items-center justify-center p-s2">
            {/* eslint-disable-next-line @next/next/no-img-element -- Stored derivatives with their own srcset. */}
            <img
              src={imageUrl(image.base, 640, "site")}
              srcSet={imageSrcSet(image.base, image.width, "site")}
              sizes="(min-width: 640px) 12rem, 100vw"
              width={image.width}
              height={image.height}
              alt={image.alt}
              loading="lazy"
              className="max-h-full w-auto max-w-full object-contain transition-transform duration-(--dur-hover) ease-out group-hover:scale-[1.03]"
            />
          </span>
        </button>
      )}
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
    </>
  );
}

/** The View button on a certificate and the enlarged image it opens (Addendum 02 section 5.8). */
export function CertificateImage({ name, image }: { name: string; image: Picture }) {
  return <Viewer name={name} image={image} variant="button" />;
}

/** The certificate itself, shown whole on its card. Pressing it opens the large picture; the image eases in on hover. */
export function CertificateThumb({ name, image }: { name: string; image: Picture }) {
  return <Viewer name={name} image={image} variant="thumb" />;
}