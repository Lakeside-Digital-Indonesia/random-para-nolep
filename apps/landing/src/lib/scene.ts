import { cityRenderer, type CityView } from "./city-gl";
import { roomRenderer, type RoomLayout, type RoomView } from "./room-gl";
import { roomsRenderer, type RoomsView } from "./rooms-gl";
import type { Kind } from "./renderer";
import type { Assets, Size } from "./view";

type Scene = { resize(size: Size, ratio: number, layout: object): void; draw(view: object): void };

export async function createScene(kind: Kind, canvas: HTMLCanvasElement | OffscreenCanvas, assets: Assets): Promise<Scene | null> {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" }) as WebGL2RenderingContext | null;
  if (!gl) return null;
  // Each page module sends the view its own renderer expects.
  if (kind === "city") {
    const city = await cityRenderer(gl, assets);
    return { resize: city.resize, draw: (view) => city.draw(view as CityView) };
  }
  if (kind === "rooms") {
    const rooms = await roomsRenderer(gl, assets);
    return { resize: rooms.resize, draw: (view) => rooms.draw(view as RoomsView) };
  }
  const room = await roomRenderer(gl, assets);
  return { resize: (size, ratio, layout) => room.resize(size, ratio, layout as RoomLayout), draw: (view) => room.draw(view as RoomView) };
}
