import { useSyncExternalStore } from "react";

/** How the app looks and moves on this device. index.html applies it before the first paint. */
export type Settings = { texture: "full" | "light" | "off"; motion: "on" | "off"; size: "normal" | "big" };
const KEY = "rpn.learn.settings.v1", root = document.documentElement;
const listeners = new Set<() => void>();
let now: Settings = { texture: (root.dataset.texture as Settings["texture"]) ?? "full", motion: (root.dataset.motion as Settings["motion"]) ?? "on", size: (root.dataset.size as Settings["size"]) ?? "normal" };

export function choose(next: Partial<Settings>) {
  now = { ...now, ...next };
  Object.assign(root.dataset, now);
  try { localStorage.setItem(KEY, JSON.stringify(now)); } catch {}
  listeners.forEach((listener) => listener());
}
export const useSettings = () => useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => now);
/** Whether to skip movement, by the choice made here or by the device. */
export const isCalm = () => now.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches;
