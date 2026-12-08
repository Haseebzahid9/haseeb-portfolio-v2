"use client";

import { useRef } from "react";
import { track } from "@/lib/analytics/client";
import { publicUrl, type MediaAsset } from "@/lib/media";

/** A project's screen recording: muted, looping, started by the visitor (Addendum 02 sections 2 and 5.4). */
export function DemoVideo({ asset, project }: { asset: MediaAsset; project: string }) {
  const played = useRef(false);
  return (
    <figure>
      <video
        src={publicUrl("media", asset.base)}
        width={asset.width}
        height={asset.height}
        controls
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={asset.alt ?? "Demo video"}
        onPlay={() => {
          // Counted once per view, not on every loop or resume.
          if (!played.current) track({ name: "demo_play", project });
          played.current = true;
        }}
        className="h-auto w-full rounded-media border border-rule"
      />
      <figcaption className="mt-s2 text-small text-ink-2">{asset.alt}</figcaption>
    </figure>
  );
}
