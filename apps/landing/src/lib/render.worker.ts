import type { Command, Reply } from "./renderer";
import { createScene } from "./scene";

const reply = (message: Reply) => self.postMessage(message);
const next = (done: () => void) => ("requestAnimationFrame" in self ? self.requestAnimationFrame(done) : setTimeout(done, 16));
let scene: Awaited<ReturnType<typeof createScene>> = null;

self.onmessage = async ({ data }: MessageEvent<Command>) => {
  if (data.type === "open") {
    data.canvas.addEventListener("contextlost", () => reply("lost"));
    data.canvas.addEventListener("webglcontextlost", () => reply("lost"));
    try {
      scene = await createScene(data.kind, data.canvas, data.assets);
    } catch (error) {
      console.warn("Canvas scene unavailable, keeping the images.", error);
    }
    reply(scene ? "ready" : "failed");
  } else if (data.type === "resize") {
    scene?.resize(data.size, data.ratio, data.layout);
  } else {
    scene?.draw(data.view);
    next(() => reply("drawn"));
  }
};

const probe = typeof OffscreenCanvas === "undefined" ? null : new OffscreenCanvas(1, 1).getContext("webgl2");
probe?.getExtension("WEBGL_lose_context")?.loseContext();
reply(probe ? "able" : "unable");
