/**
 * Opens a renderer in a worker, or on the page when the browser cannot.
 * Opening a GL context alone can block a phone for a quarter of a second.
 */
import type { Assets, Size } from "./view";

export type Kind = "room" | "city" | "rooms";
export type Command =
  | { type: "open"; kind: Kind; canvas: OffscreenCanvas; assets: Assets }
  | { type: "resize"; size: Size; ratio: number; layout: object }
  | { type: "draw"; view: object };
export type Reply = "able" | "unable" | "ready" | "drawn" | "failed" | "lost";

/** A canvas cannot be taken back from a worker, so ask whether it can draw before handing one over. */
async function ableWorker() {
  const worker = new Worker(new URL("./render.worker.ts", import.meta.url), { type: "module" });
  const able = await new Promise<boolean>((resolve) => {
    worker.onerror = () => resolve(false);
    worker.onmessage = ({ data }: MessageEvent<Reply>) => resolve(data === "able");
  });
  if (able) return worker;
  worker.terminate();
  return null;
}

export async function openRenderer(kind: Kind, canvas: HTMLCanvasElement, sources: Record<string, HTMLImageElement>, lost: () => void) {
  const entries = await Promise.all(Object.entries(sources).map(async ([name, image]) => [name, await createImageBitmap(image)] as const));
  const assets: Assets = Object.fromEntries(entries);
  const sent: number[] = [];
  let latency = 0, notify: (() => void)[] = [];
  const done = () => {
    latency = performance.now() - (sent.shift() ?? performance.now());
    notify.forEach((resolve) => resolve());
    notify = [];
  };
  const status = {
    waiting: () => sent.length,
    latency: () => latency,
    drawn: () => new Promise<void>((resolve) => notify.push(resolve)),
  };

  const worker = "transferControlToOffscreen" in canvas ? await ableWorker() : null;
  if (worker) {
    const send = (command: Command, transfer: Transferable[] = []) => worker.postMessage(command, transfer);
    const ready = await new Promise<boolean>((resolve) => {
      worker.onerror = () => resolve(false);
      worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        if (data === "ready" || data === "failed") resolve(data === "ready");
        else if (data === "drawn") done();
        else lost();
      };
      const offscreen = canvas.transferControlToOffscreen();
      send({ type: "open", kind, canvas: offscreen, assets }, [offscreen, ...Object.values(assets)]);
    });
    if (!ready) {
      worker.terminate();
      return null;
    }
    return {
      ...status,
      resize: (size: Size, ratio: number, layout: object) => send({ type: "resize", size, ratio, layout }),
      draw(view: object) {
        sent.push(performance.now());
        send({ type: "draw", view });
      },
    };
  }

  const { createScene } = await import("./scene");
  const local = await createScene(kind, canvas, assets);
  if (!local) return null;
  canvas.addEventListener("webglcontextlost", lost);
  return {
    ...status,
    resize: local.resize,
    draw(view: object) {
      sent.push(performance.now());
      local.draw(view);
      requestAnimationFrame(done);
    },
  };
}
