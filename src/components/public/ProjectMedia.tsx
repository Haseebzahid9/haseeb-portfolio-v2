"use client";

import { Pause } from "@phosphor-icons/react/dist/ssr/Pause";
import { Play } from "@phosphor-icons/react/dist/ssr/Play";
import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/analytics/client";
import { cn } from "@/lib/cn";
import { imageSrcSet, imageUrl, publicUrl, type MediaAsset } from "@/lib/media";

function Picture({ asset }: { asset: MediaAsset }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP derivatives with their own srcset
    <img
      src={imageUrl(asset.base, 1280)}
      srcSet={imageSrcSet(asset.base, asset.width)}
      sizes="(min-width: 1024px) 640px, 100vw"
      width={asset.width}
      height={asset.height}
      alt={asset.alt ?? ""}
      loading="lazy"
      className="size-full object-cover object-top transition-transform duration-(--dur-hover) ease-out motion-safe:group-hover:scale-[1.03]"
    />
  );
}

/**
 * Muted loop that plays only while it is on screen, never on its own with reduced motion, and always has a pause
 * button (it runs longer than five seconds). Nothing is downloaded until it first plays.
 */
function Demo({ asset, poster, project }: { asset: MediaAsset; poster: MediaAsset; project: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const stopped = useRef(false);
  const counted = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) video.pause();
        else if (!stopped.current) void video.play().catch(() => undefined);
      },
      { threshold: 0.6 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    stopped.current = !video.paused;
    if (video.paused) void video.play().catch(() => undefined);
    else video.pause();
  };

  return (
    <div className="relative size-full">
      <video
        ref={ref}
        src={publicUrl("media", asset.base)}
        poster={imageUrl(poster.base, 1280)}
        muted
        loop
        playsInline
        preload="none"
        aria-label={asset.alt ?? "Demo video"}
        onPlay={() => {
          setPlaying(true);
          if (!counted.current) track({ name: "demo_play", project });
          counted.current = true;
        }}
        onPause={() => setPlaying(false)}
        className="size-full object-cover object-top"
      />
      <button type="button" onClick={toggle} className="absolute right-s3 bottom-s3 inline-grid size-target place-items-center rounded-chip border border-navy-rule bg-navy text-on-navy hover:text-teal-on-navy">
        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        <span className="sr-only">{playing ? "Pause the demo" : "Play the demo"}</span>
      </button>
    </div>
  );
}

/** A screen with no browser frame: used for illustrations, which are not screenshots. */
export const isIllustration = (asset: MediaAsset) => asset.caption === "Illustration";

/**
 * The media side of a featured project (Addendum 03 section 6.1): a browser-style frame around real screens, with
 * tabs to switch between the demo and the screenshots. An illustration is shown on the navy panel without a frame.
 */
export function ProjectMedia({ cover, screens, video, address, project }: { cover: MediaAsset; screens: MediaAsset[]; video?: MediaAsset | null; address: string; project: string }) {
  const tabs = [
    ...(video ? [{ id: video.id, label: "Demo", asset: video }] : []),
    { id: cover.id, label: cover.caption ?? "Screen", asset: cover },
    ...screens.slice(0, 2).map((asset, i) => ({ id: asset.id, label: asset.caption ?? `Screen ${i + 2}`, asset })),
  ];
  const [active, setActive] = useState(tabs[0].id);
  const shown = tabs.find((tab) => tab.id === active) ?? tabs[0];

  if (isIllustration(cover)) {
    return (
      <div className="flex h-full items-center rounded-card bg-navy p-s5">
        <div className="aspect-16/10 w-full overflow-hidden rounded-media">
          <Picture asset={cover} />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col justify-center gap-s4 rounded-card bg-navy p-s5">
      <div className="overflow-hidden rounded-media border border-navy-rule">
        <div className="flex items-center gap-s2 border-b border-navy-rule bg-navy px-s3 py-s2">
          {[0, 1, 2].map((dot) => (
            <span key={dot} aria-hidden="true" className="size-s2 shrink-0 rounded-chip bg-navy-rule" />
          ))}
          <span className="ml-s3 min-w-0 truncate font-mono text-label text-on-navy-2">{address}</span>
        </div>
        <div className="aspect-16/10 overflow-hidden bg-sunken">
          {shown.asset.kind === "demo_video" ? <Demo asset={shown.asset} poster={cover} project={project} /> : <Picture key={shown.id} asset={shown.asset} />}
        </div>
      </div>
      {tabs.length > 1 ? (
        <div className="flex flex-wrap gap-s2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={tab.id === shown.id}
              onClick={() => setActive(tab.id)}
              className={cn(
                "min-h-target-fine rounded-chip border px-s4 text-label transition-colors pointer-coarse:min-h-target",
                tab.id === shown.id ? "border-teal-on-navy text-on-navy" : "border-navy-rule text-on-navy-2 hover:text-on-navy",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
