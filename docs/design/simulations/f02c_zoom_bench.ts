// Synthetic benchmark 2: sprite cache eviction during zoom + treeOf-equivalent geometry cost + memory table
import { mountGlitch, type Torn } from "../../../apps/learn/src/lib/glitch.ts";
import type { Palette } from "../../../apps/learn/src/lib/palette.ts";

let simNow = 0;
Object.defineProperty(globalThis, "performance", { value: { now: () => simNow }, configurable: true });
(globalThis as any).requestAnimationFrame = () => 1;
(globalThis as any).cancelAnimationFrame = () => {};

let createdSprites: { w: number; h: number }[] = [];
let clearCount = 0;
const origClear = Map.prototype.clear;

function makeCanvas() {
  const c: any = {
    _w: 0,
    _h: 0,
    get width() { return this._w; },
    set width(v: number) { this._w = v; },
    get height() { return this._h; },
    set height(v: number) { this._h = v; },
    style: { width: "", height: "", transform: "" },
    getContext: () => ({
      imageSmoothingEnabled: true,
      fillStyle: "",
      setTransform: () => {},
      clearRect: () => {},
      drawImage: () => {},
      fillRect: () => {},
      fill: () => {},
      beginPath: () => {},
      lineTo: () => {},
      closePath: () => {},
    }),
  };
  return c;
}

(globalThis as any).matchMedia = () => Object.assign(new EventTarget(), { matches: false });
(globalThis as any).document = Object.assign(new EventTarget(), {
  createElement: () => {
    const c = makeCanvas();
    createdSprites.push({ get w() { return c.width; }, get h() { return c.height; } });
    return c;
  },
});

// Build a synthetic zoom fixture: 4 trunks, 15 subs, 43 skills = 62 nodes
const nodes: Torn[] = [];
const looksTrunk = ["raw", "part", "none"];
const looksSkill = ["locked", "open", "now", "none"];
for (let i = 0; i < 4; i++) {
  nodes.push({ key: `t${i}`, x: (i % 2) * 680, y: Math.floor(i / 2) * 640, size: 190, look: looksTrunk[i % 3]!, harm: 1, picked: false, wait: 1.6 });
}
for (let i = 0; i < 15; i++) {
  nodes.push({ key: `s${i}`, x: (i % 4) * 300, y: Math.floor(i / 4) * 300, size: 104, look: looksTrunk[i % 3]!, harm: 0.75, picked: false, wait: 1 });
}
for (let i = 0; i < 43; i++) {
  nodes.push({ key: `k${i}`, x: (i % 8) * 180, y: Math.floor(i / 8) * 180, size: 64, look: looksSkill[i % 4]!, harm: 0.75, picked: i === 0, wait: 1 });
}

function testZoomSweep(dpr: number) {
  (globalThis as any).devicePixelRatio = dpr;
  createdSprites = [];
  clearCount = 0;
  const origMapClear = Map.prototype.clear;
  Map.prototype.clear = function () {
    clearCount++;
    return origMapClear.call(this);
  };

  const main = makeCanvas();
  createdSprites = [];
  const handle = mountGlitch(main, () => false, {} as Palette);
  handle.set(nodes);

  // Sweep zoom from 0.03 to 1.7 in 120 steps (e.g. pinch/wheel zoom)
  for (let i = 0; i <= 120; i++) {
    const k = 0.03 * Math.pow(1.7 / 0.03, i / 120);
    handle.look({ x: 500, y: 300, k }, 1395, 700);
    handle.paint();
  }
  // Sweep back from 1.7 to 0.03
  for (let i = 120; i >= 0; i--) {
    const k = 0.03 * Math.pow(1.7 / 0.03, i / 120);
    handle.look({ x: 500, y: 300, k }, 1395, 700);
    handle.paint();
  }

  Map.prototype.clear = origMapClear;
  handle.stop();

  const totalSpritePixels = createdSprites.reduce((acc, s) => acc + s.w * s.h, 0);
  return {
    dpr,
    effectiveDpr: Math.min(2, dpr),
    spriteCanvasesCreated: createdSprites.length,
    mapClearCount: clearCount,
    totalAllocBytesRGBA: totalSpritePixels * 4,
    totalAllocMiB: +(totalSpritePixels * 4 / (1024 * 1024)).toFixed(2),
  };
}

console.log("Zoom sweep results (0.03 -> 1.7 -> 0.03):");
console.log(JSON.stringify([testZoomSweep(1), testZoomSweep(2), testZoomSweep(3)], null, 2));
