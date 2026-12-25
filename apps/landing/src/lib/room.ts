/**
 * The hero room on a tube-screen canvas. The DOM stays the source of layout:
 * every frame reads the rectangles of the existing <img> layers, so breakpoints
 * and scroll animation live in CSS only.
 */
import topicsPlate from "../assets/plates/topics.avif";
import wallPlate from "../assets/plates/wall.avif";
import { mountField } from "./field";
import { diveAt, type Rect } from "./view";

const LAYERS = ["fridge", "desk", "mattress", "bottle", "chair"] as const;

async function rasterize(svg: SVGElement, w: number, h: number, css = "") {
  const copy = svg.cloneNode(true) as SVGElement;
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(w));
  copy.setAttribute("height", String(h));
  copy.setAttribute("style", css);
  const image = new Image();
  image.src = `data:image/svg+xml,${encodeURIComponent(copy.outerHTML)}`;
  await image.decode();
  return image;
}

const picture = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};
function box(node: Element, base: DOMRect): Rect {
  const r = node.getBoundingClientRect();
  return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
}

export async function mountRoom(scene: HTMLElement) {
  const room = scene.querySelector<HTMLElement>(".room")!;
  const stage = scene.querySelector<HTMLElement>(".stage")!;
  const topics = scene.querySelector<HTMLElement>(".topics")!;
  const find = <T extends Element>(selector: string) => room.querySelector<T>(selector)!;
  const wall = find(".wall");
  const images = Object.fromEntries(LAYERS.map((name) => {
    const node = find<HTMLElement>(`.${name}`);
    return [name, node instanceof HTMLImageElement ? node : node.querySelector("img")!];
  })) as Record<(typeof LAYERS)[number], HTMLImageElement>;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "ping";
  button.setAttribute("aria-label", "Nyalakan kamar dari monitor");

  let pinned = false, greeted = false;
  const lean = { x: 0, y: 0 };
  const field = await mountField({
    kind: "room", host: room, live: room, events: scene, ignore: "a, button",
    sources: {
      ...images,
      wall: await picture(wallPlate.src),
      atlas: await picture(topicsPlate.src),
      emblem: await rasterize(find(".screen svg"), 224, 187, "--ink:#1230a8;--ear:#e0219f"),
      blades: await rasterize(find(".fan"), 256, 256),
      sleep: await rasterize(find(".sleep"), 288, 208, "color:#e6fbff"),
    },
    layout() {
      pinned = getComputedStyle(stage).position === "sticky";
      const base = topics.getBoundingClientRect();
      return { icons: [...topics.querySelectorAll(".map i")].map((icon) => box(icon, base)) };
    },
    view({ width, height, lamp, ease }) {
      const base = room.getBoundingClientRect(), around = scene.getBoundingClientRect();
      const progress = pinned ? -around.top / Math.max(1, around.height - height) : 0;
      const toX = lamp.goal * (0.5 - lamp.tx / width), toY = lamp.goal * (0.5 - lamp.ty / height);
      lean.x += (toX - lean.x) * ease * 0.6;
      lean.y += (toY - lean.y) * ease * 0.6;
      const rects = { wall: box(wall, base) } as Record<string, Rect>;
      for (const name of LAYERS) rects[name] = box(images[name], base);
      const desk = rects.desk!;
      button.hidden = diveAt(progress) > 0;
      button.style.transform = `translate(${desk.x + desk.w * 0.3}px,${desk.y + desk.h * 0.09}px)`;
      button.style.width = `${desk.w * 0.23}px`;
      button.style.height = `${desk.h * 0.24}px`;
      return {
        view: { progress, rects, lean: { ...lean }, spin: -scrollY / 90 },
        moving: Math.abs(toX - lean.x) + Math.abs(toY - lean.y) > 0.002,
      };
    },
  });
  if (!field) return null;

  function greet() {
    const base = room.getBoundingClientRect(), r = button.getBoundingClientRect();
    field!.wave(r.left - base.left + r.width / 2, r.top - base.top + r.height / 2);
  }
  button.addEventListener("click", greet);
  return {
    async start() {
      room.append(button);
      if (!(await field.start())) return;
      if (!greeted) greet();
      greeted = true;
    },
    stop() {
      field.stop();
      button.remove();
    },
  };
}
