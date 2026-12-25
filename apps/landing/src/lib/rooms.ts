/** The philosophy story. The room buttons in the page decide where rooms are drawn. */
import together from "../assets/plates/rooms-together.avif";
import { mountField } from "./field";

const picture = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

export async function mountRooms(section: HTMLElement) {
  const stage = section.querySelector<HTMLElement>(".stage")!;
  const buttons = [...section.querySelectorAll<HTMLElement>(".rooms button")];
  const field = await mountField({
    kind: "rooms", host: stage, live: section, events: stage, ignore: "a, button, .talk",
    sources: { alone: await picture(section.querySelector<HTMLImageElement>(".before")!.src), together: await picture(together.src) },
    view({ height }) {
      const base = stage.getBoundingClientRect(), around = section.getBoundingClientRect();
      const pinned = around.height > height * 1.5;
      const progress = pinned ? Math.min(1, Math.max(0, -around.top / (around.height - height))) : 1;
      const rooms = buttons.map((button) => {
        const r = button.getBoundingClientRect();
        return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
      });
      return { view: { progress, rooms, pick: buttons.findIndex((button) => button.getAttribute("aria-pressed") === "true") } };
    },
  });
  section.addEventListener("rpn:pick", () => field?.wake());
  return field;
}
