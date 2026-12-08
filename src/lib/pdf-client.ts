/** pdf.js, loaded only when something is about to draw a PDF (NFR-004). */
export async function loadPdfjs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  return pdfjs;
}

export const ZOOM_STEPS = [0.5, 0.75, 1, 1.25, 1.5, 2] as const;
/** CSS pixels per PDF point, so 100% matches the printed size as other viewers show it. */
export const CSS_UNITS = 96 / 72;

export type Zoom = number | "width" | "page";

export const clampZoom = (value: number) => Math.min(2, Math.max(0.5, value));

/** The next step up or down from any zoom, including one reached by pinching or fitting. */
export function stepZoom(current: number, direction: 1 | -1): number {
  const steps = direction === 1 ? ZOOM_STEPS.filter((s) => s > current + 0.001) : ZOOM_STEPS.filter((s) => s < current - 0.001).reverse();
  return steps[0] ?? (direction === 1 ? 2 : 0.5);
}

/** The zoom that makes a page of this size (in points) fit the space. */
export function fitZoom(mode: "width" | "page", page: { width: number; height: number }, space: { width: number; height: number }): number {
  const byWidth = space.width / (page.width * CSS_UNITS);
  const fit = mode === "width" ? byWidth : Math.min(byWidth, space.height / (page.height * CSS_UNITS));
  // Fitting may go below the smallest step, so a whole page still fits across a phone.
  return Math.min(2, Math.max(0.2, fit));
}
