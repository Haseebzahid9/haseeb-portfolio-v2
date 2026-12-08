"use client";

import { ArrowClockwise } from "@phosphor-icons/react/dist/ssr/ArrowClockwise";
import { Minus } from "@phosphor-icons/react/dist/ssr/Minus";
import { Plus } from "@phosphor-icons/react/dist/ssr/Plus";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Button } from "@/components/public/Button";
import { clampCrop, cropScale, FRAME, initialCrop, MAX_ZOOM, OUTPUT, type Crop } from "@/lib/crop";

const round = "inline-grid size-target shrink-0 place-items-center rounded-chip border border-control bg-surface text-ink-2 transition-transform duration-(--dur-press) hover:border-accent hover:text-accent-strong active:scale-[0.97] disabled:opacity-40";

/**
 * Drag to move, slide to zoom, turn in quarter steps, then save exactly what is inside the circle. Arrow keys move the
 * picture and plus and minus zoom, so it works without a mouse.
 */
export function PhotoCropper({ source, busy, onSave, onCancel }: { source: Blob; busy: boolean; onSave: (file: File) => void; onCancel: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [failed, setFailed] = useState(false);
  const [crop, setCrop] = useState<Crop>(initialCrop);

  useEffect(() => {
    let cancelled = false;
    createImageBitmap(source, { imageOrientation: "from-image" })
      .then((bitmap) => !cancelled && setImage(bitmap))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [source]);

  const draw = (target: HTMLCanvasElement, size: number) => {
    const context = target.getContext("2d");
    if (!context || !image) return;
    const k = size / FRAME;
    const scale = cropScale(image, crop.zoom) * k;
    context.clearRect(0, 0, size, size);
    context.save();
    context.translate(size / 2 + crop.x * k, size / 2 + crop.y * k);
    context.rotate((crop.rotation * Math.PI) / 180);
    context.drawImage(image, (-image.width * scale) / 2, (-image.height * scale) / 2, image.width * scale, image.height * scale);
    context.restore();
  };

  useEffect(() => {
    if (canvas.current) draw(canvas.current, OUTPUT);
  });

  const change = (next: Partial<Crop>) => image && setCrop((current) => clampCrop(image, { ...current, ...next }));
  const move = (dx: number, dy: number) => image && setCrop((current) => clampCrop(image, { ...current, x: current.x + dx, y: current.y + dy }));

  const onPointerDown = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerMove = (event: PointerEvent) => {
    if (!drag.current) return;
    move(event.clientX - drag.current.x, event.clientY - drag.current.y);
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, [number, number]> = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] };
    if (steps[event.key]) move(...steps[event.key]);
    else if (event.key === "+" || event.key === "=") change({ zoom: crop.zoom + 0.1 });
    else if (event.key === "-") change({ zoom: crop.zoom - 0.1 });
    else return;
    event.preventDefault();
  };

  const save = () => {
    const output = document.createElement("canvas");
    output.width = OUTPUT;
    output.height = OUTPUT;
    draw(output, OUTPUT);
    output.toBlob((blob) => blob && onSave(new File([blob], "profile.png", { type: "image/png" })), "image/png");
  };

  if (failed) {
    return (
      <div role="alert" className="flex flex-col items-start gap-s3">
        <p className="text-small text-danger">That picture could not be opened. Try another file.</p>
        <Button variant="outline" onClick={onCancel}>
          Back
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-s4">
      <div
        role="application"
        aria-label="Position your photo. Drag, or use the arrow keys to move and plus or minus to zoom."
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onKeyDown={onKeyDown}
        className="size-64 cursor-grab touch-none overflow-hidden rounded-chip border-2 border-accent bg-sunken active:cursor-grabbing"
      >
        <canvas ref={canvas} width={OUTPUT} height={OUTPUT} className="size-full" />
      </div>
      <p className="text-label text-ink-3">Drag the picture to place your face in the circle.</p>
      <div className="flex w-full max-w-72 items-center gap-s3">
        <button type="button" className={round} onClick={() => change({ zoom: crop.zoom - 0.2 })} disabled={crop.zoom <= 1} aria-label="Zoom out">
          <Minus size={16} aria-hidden="true" />
        </button>
        <label className="min-w-0 flex-1">
          <span className="sr-only">Zoom</span>
          <input type="range" min={1} max={MAX_ZOOM} step={0.05} value={crop.zoom} onChange={(event) => change({ zoom: Number(event.target.value) })} className="w-full accent-accent" />
        </label>
        <button type="button" className={round} onClick={() => change({ zoom: crop.zoom + 0.2 })} disabled={crop.zoom >= MAX_ZOOM} aria-label="Zoom in">
          <Plus size={16} aria-hidden="true" />
        </button>
        <button type="button" className={round} onClick={() => change({ rotation: (crop.rotation + 90) % 360 })} aria-label="Rotate">
          <ArrowClockwise size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="flex flex-wrap justify-center gap-s3">
        <Button loading={busy} onClick={save} disabled={!image}>
          Save photo
        </Button>
        <Button variant="outline" onClick={() => setCrop(initialCrop)}>
          Reset
        </Button>
        <Button variant="text" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
