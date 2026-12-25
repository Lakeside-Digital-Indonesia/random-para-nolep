/** The plain data a page hands to a renderer each frame, and the maths both sides share. */
export type Rect = { x: number; y: number; w: number; h: number };
export type Size = { width: number; height: number };
export type Assets = Record<string, ImageBitmap>;
export type View = {
  /** How far the pinned scene has been scrolled, 0 to 1. */
  progress: number;
  lamp: { x: number; y: number; power: number };
  /** Pixel waves; age runs from 0 to 1. */
  waves: { x: number; y: number; age: number }[];
};

export const ramp = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** How deep the camera is into the monitor at a given point of the hero. */
export const diveAt = (progress: number) => ramp(0.45, 0.71, progress);

/** A 2D canvas that exists in workers too. */
export function blank(width: number, height: number) {
  const w = Math.max(2, Math.round(width)), h = Math.max(2, Math.round(height));
  if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
  return Object.assign(document.createElement("canvas"), { width: w, height: h });
}
