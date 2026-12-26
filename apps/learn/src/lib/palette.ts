import { useSyncExternalStore } from "react";

/** Every colour a theme has to have. A canvas cannot read CSS by itself, so it gets them from here. */
export const TOKENS = [
  "--bg", "--surface", "--text", "--muted", "--accent", "--signal", "--on-accent",
  "--ink-strong", "--accent-deep", "--panel", "--line-strong", "--bright",
  "--reply-right", "--reply-wrong", "--code-number", "--made",
  "--tone-guess", "--tone-guess-back", "--tone-wrong", "--tone-wrong-back", "--tone-right", "--tone-right-back", "--tone-hint", "--tone-hint-back",
  "--skill-none", "--skill-none-fill", "--skill-locked", "--skill-locked-fill", "--skill-open", "--skill-open-fill",
  "--dim", "--complaint", "--code-tag", "--code-tag-bright", "--code-value", "--button-off", "--step-off", "--step-rest", "--row", "--choice-over",
  "--page", "--page-ink", "--page-bar", "--page-line", "--page-soft", "--page-edge", "--page-quiet", "--locked-text",
  "--locked-word", "--locked-head", "--none-head", "--path-off", "--path-on", "--dead-accent", "--dead-signal", "--folder-back", "--dots",
  "--ink-print", "--ghost", "--wall", "--wall-0", "--wall-1", "--wall-2", "--wall-3", "--wall-4", "--mask", "--ink-8", "--ink-12", "--ink-17",
  "--ink-20", "--ink-22", "--ink-25", "--ink-30", "--ink-40", "--ink-50", "--ink-62", "--ink-80", "--ink-85", "--ink-95", "--bg-55", "--bg-72",
  "--bg-88", "--signal-70", "--accent-50", "--line-53", "--google-text",
  "--comic-ink", "--comic-paper",
] as const;
export type Palette = Readonly<Record<typeof TOKENS[number], string>>;

/** A canvas ignores a colour it does not know and keeps the previous one, so a missing token gets the text colour and a message. */
export function paletteFrom(style: Pick<CSSStyleDeclaration, "color" | "getPropertyValue">): Palette {
  const missing: string[] = [];
  const colours = Object.fromEntries(TOKENS.map((name) => {
    const value = style.getPropertyValue(name).trim();
    if (!value) missing.push(name);
    return [name, value || style.color];
  }));
  if (missing.length) console.error(`Theme without ${missing.join(", ")}`);
  return colours as Palette;
}

let known: { theme: string | undefined; colours: Palette } | null = null;
/** The same object until the theme changes. */
export function palette(): Palette {
  const root = document.documentElement, theme = root.dataset.theme;
  if (!known || known.theme !== theme) known = { theme, colours: paletteFrom(getComputedStyle(root)) };
  return known.colours;
}

const listeners = new Set<() => void>();
let observer: MutationObserver | null = null;
/** Calls back when data-theme on the root changes. Returns how to stop. */
export function watchPalette(listener: () => void) {
  if (!observer) {
    observer = new MutationObserver(() => listeners.forEach((one) => one()));
    observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) { observer?.disconnect(); observer = null; }
  };
}
export const usePalette = () => useSyncExternalStore(watchPalette, palette);
