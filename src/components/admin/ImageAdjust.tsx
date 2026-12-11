"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Button } from "@/components/public/Button";

type Frame = "original" | "landscape";

/**
 * Rotate, zoom and crop a picture in the browser before it is uploaded. Nothing leaves the page until the owner
 * presses Apply and then Upload; Apply hands back a new file in place of the original.
 */
export function ImageAdjust({ source, onApply, onCancel }: { source: File; onApply: (file: File) => void; onCancel: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const ids = { zoom: useId(), x: useId(), y: useId() };
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [turns, setTurns] = useState(0);
  const [frame, setFrame] = useState<Frame>("original");
  const [zoom, setZoom] = useState(1);
  const [px, setPx] = useState(0.5);
  const [py, setPy] = useState(0.5);

  useEffect(() => {
    const url = URL.createObjectURL(source);
    const img = new Image();
    img.onload = () => setImage(img);
    img.onerror = () => setFailed(true);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [source]);

  // The region of the rotated picture that the frame shows.
  const region = useMemo(() => {
    if (!image) return null;
    const sideways = turns % 2 === 1;
    const w = sideways ? image.naturalHeight : image.naturalWidth;
    const h = sideways ? image.naturalWidth : image.naturalHeight;
    const aspect = frame === "landscape" ? 4 / 3 : w / h;
    const fitW = w / h > aspect ? h * aspect : w;
    const fitH = fitW / aspect;
    const cw = fitW / zoom;
    const ch = fitH / zoom;
    return { w, h, cw, ch, x: (w - cw) * px, y: (h - ch) * py };
  }, [image, turns, frame, zoom, px, py]);

  function paint(target: HTMLCanvasElement, outWidth: number) {
    if (!image || !region) return;
    const outHeight = Math.round((outWidth * region.ch) / region.cw);
    target.width = outWidth;
    target.height = outHeight;
    const ctx = target.getContext("2d");
    if (!ctx) return;
    // Rotate the whole picture first, then take the region out of it.
    const rotated = document.createElement("canvas");
    rotated.width = region.w;
    rotated.height = region.h;
    const rctx = rotated.getContext("2d");
    if (!rctx) return;
    rctx.translate(region.w / 2, region.h / 2);
    rctx.rotate((turns * Math.PI) / 2);
    rctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, outWidth, outHeight);
    ctx.drawImage(rotated, region.x, region.y, region.cw, region.ch, 0, 0, outWidth, outHeight);
  }

  useEffect(() => {
    if (canvas.current) paint(canvas.current, 640);
  });

  function apply() {
    if (!region) return;
    const out = document.createElement("canvas");
    paint(out, Math.min(1920, Math.round(region.cw)));
    out.toBlob(
      (blob) => {
        if (blob) onApply(new File([blob], `${source.name.replace(/\.[^.]+$/, "")}-adjusted.jpg`, { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.92,
    );
  }

  function onPointerDown(event: React.PointerEvent) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, px, py };
  }
  function onPointerMove(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drag.current || !region) return;
    const box = event.currentTarget.getBoundingClientRect();
    const slackX = region.w - region.cw;
    const slackY = region.h - region.ch;
    const dx = ((event.clientX - drag.current.x) / box.width) * region.cw;
    const dy = ((event.clientY - drag.current.y) / box.height) * region.ch;
    if (slackX > 0) setPx(Math.min(1, Math.max(0, drag.current.px - dx / slackX)));
    if (slackY > 0) setPy(Math.min(1, Math.max(0, drag.current.py - dy / slackY)));
  }

  if (failed) {
    return (
      <div className="flex flex-col items-start gap-s3">
        <p role="alert" className="text-small text-danger">This image could not be opened for editing. You can still upload it as it is.</p>
        <Button variant="text" onClick={onCancel}>Back</Button>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-s3">
      <canvas
        ref={canvas}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => (drag.current = null)}
        aria-label="Preview of the adjusted picture. Drag to move it."
        className="h-auto max-h-72 w-full max-w-md cursor-grab touch-none rounded-media border border-rule bg-sunken object-contain active:cursor-grabbing"
      />
      <div className="flex flex-wrap gap-s2">
        <Button variant="outline" onClick={() => setTurns((t) => (t + 3) % 4)}>Rotate left</Button>
        <Button variant="outline" onClick={() => setTurns((t) => (t + 1) % 4)}>Rotate right</Button>
        <Button variant="outline" onClick={() => setFrame(frame === "original" ? "landscape" : "original")}>
          Shape: {frame === "original" ? "Keep original" : "Landscape 4:3"}
        </Button>
        <Button variant="text" onClick={() => { setTurns(0); setZoom(1); setPx(0.5); setPy(0.5); setFrame("original"); }}>Reset</Button>
      </div>
      <div className="grid max-w-md gap-s2 text-small">
        <label htmlFor={ids.zoom} className="font-medium">Zoom</label>
        <input id={ids.zoom} type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} />
        <label htmlFor={ids.x} className="font-medium">Move left or right</label>
        <input id={ids.x} type="range" min={0} max={1} step={0.01} value={px} onChange={(e) => setPx(Number(e.target.value))} />
        <label htmlFor={ids.y} className="font-medium">Move up or down</label>
        <input id={ids.y} type="range" min={0} max={1} step={0.01} value={py} onChange={(e) => setPy(Number(e.target.value))} />
      </div>
      <div className="flex flex-wrap gap-s2">
        <Button onClick={apply}>Apply changes</Button>
        <Button variant="text" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}
