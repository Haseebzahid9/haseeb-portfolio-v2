/** The geometry of the round profile photo cropper. Offsets are in preview pixels from the centre. */
export type Crop = { zoom: number; x: number; y: number; rotation: number };

export const FRAME = 256;
export const OUTPUT = 512;
export const MAX_ZOOM = 4;

export const initialCrop: Crop = { zoom: 1, x: 0, y: 0, rotation: 0 };

type Size = { width: number; height: number };

/** Preview pixels per image pixel: at zoom 1 the shorter side just fills the frame. */
export const cropScale = (image: Size, zoom: number) => (FRAME / Math.min(image.width, image.height)) * zoom;

/** Keeps the picture covering the whole circle, so no empty edge can be saved. */
export function clampCrop(image: Size, crop: Crop): Crop {
  const zoom = Math.min(MAX_ZOOM, Math.max(1, crop.zoom));
  const turned = crop.rotation % 180 !== 0;
  const scale = cropScale(image, zoom);
  const reach = (side: number) => Math.max(0, (side * scale - FRAME) / 2);
  const limitX = reach(turned ? image.height : image.width);
  const limitY = reach(turned ? image.width : image.height);
  const clamp = (value: number, limit: number) => Math.min(limit, Math.max(-limit, value)) || 0;
  return { zoom, rotation: crop.rotation, x: clamp(crop.x, limitX), y: clamp(crop.y, limitY) };
}
