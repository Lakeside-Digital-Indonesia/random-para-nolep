/**
 * The finale: one lit pane pulls back into a window, a building, then the city.
 * Other windows wake up on scroll, and the camera returns to the visitor's own.
 */
import { mountField } from "./field";

export async function mountCity(section: HTMLElement, panes: () => string) {
  const stage = section.querySelector<HTMLElement>(".stage")!;
  const skyline = new Image();
  // The same URL as the picture in the page, so it is only downloaded once.
  skyline.src = section.querySelector<HTMLImageElement>(".skyline")!.src;
  await skyline.decode();
  const field = await mountField({
    kind: "city", host: stage, live: section, events: stage, ignore: "a, button, label, .paint",
    sources: { skyline },
    view({ height }) {
      const around = section.getBoundingClientRect();
      const pinned = around.height > height * 1.5;
      const progress = pinned ? Math.min(1, Math.max(0, -around.top / (around.height - height))) : 1;
      return { view: { progress, panes: panes() } };
    },
  });
  document.addEventListener("rpn:panes", () => field?.wake());
  return field;
}
