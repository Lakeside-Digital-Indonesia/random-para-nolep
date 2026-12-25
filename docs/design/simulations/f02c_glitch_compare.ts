// Synthetic benchmark 4: Exact 56-node PLAN simulation for mountGlitch + memory calculation
import { mountGlitch, type Torn } from "../../../apps/learn/src/lib/glitch.ts";
import type { Palette } from "../../../apps/learn/src/lib/palette.ts";

let simNow = 0;
let nextId = 1;
const scheduled = new Map<number, (now: number) => void>();
Object.defineProperty(globalThis, "performance", { value: { now: () => simNow }, configurable: true });
(globalThis as any).requestAnimationFrame = (cb: (now: number) => void) => { const id = nextId++; scheduled.set(id, cb); return id; };
(globalThis as any).cancelAnimationFrame = (id: number) => { scheduled.delete(id); };

const PLAN = [
  { id: "wawasan", at: [680, -1010] as [number, number], subs: [
    { turn: 198, skills: [0, 0, 0] },
    { turn: 270, skills: [0, 0, 0] },
    { turn: 330, skills: [1, 0] },
    { turn: 54, skills: [0, 0, 0] },
    { turn: 126, skills: [0, 0] },
  ] },
  { id: "frontend", at: [0, 0] as [number, number], subs: [
    { turn: 150, skills: [1, 1, 1] },
    { turn: 217, skills: [1, 1] },
    { turn: 283, skills: [0, 0, 0] },
    { turn: 350, skills: [1, 1, 0] },
  ] },
  { id: "backend", at: [1360, 0] as [number, number], subs: [
    { turn: 190, skills: [1, 0] },
    { turn: 257, skills: [0, 0] },
    { turn: 323, skills: [0, 0] },
    { turn: 30, skills: [0, 0, 0] },
  ] },
  { id: "fullstack", at: [680, 640] as [number, number], subs: [
    { turn: 150, skills: [0, 0] },
    { turn: 30, skills: [0, 0] },
  ] },
];
const out = (x: number, y: number, turn: number, far: number) => { const a = (turn * Math.PI) / 180; return { x: Math.round(x + Math.cos(a) * far), y: Math.round(y + Math.sin(a) * far) }; };

// Fresh user (0 progress): all 56 nodes are torn!
const exactNodes: Torn[] = [];
PLAN.forEach((tr, ti) => {
  const [tx, ty] = tr.at;
  const hasMade = tr.subs.some((s) => s.skills.some((k) => k === 1));
  exactNodes.push({ key: tr.id, x: tx, y: ty, size: 190, look: hasMade ? "raw" : "none", harm: hasMade ? 1 : 0.4, picked: false, wait: 1.6 });
  tr.subs.forEach((s, si) => {
    const sp = out(tx, ty, s.turn, 300), step = s.skills.length > 2 ? 52 : 60;
    const subHasMade = s.skills.some((k) => k === 1);
    exactNodes.push({ key: `${tr.id}/${si}`, x: sp.x, y: sp.y, size: 104, look: subHasMade ? "raw" : "none", harm: subHasMade ? 1 : 0.4, picked: false, wait: 1 });
    s.skills.forEach((k, ki) => {
      const sk = out(sp.x, sp.y, s.turn + (ki - (s.skills.length - 1) / 2) * step, 168);
      const look = k === 0 ? "none" : (ti === 0 && si === 2 && ki === 0) ? "now" : (ti === 1 && si === 0 && ki === 0) ? "open" : "locked";
      const harm = look === "none" ? 0.4 : look === "locked" ? 1 : 0.75;
      exactNodes.push({ key: `skill/${ti}-${si}-${ki}`, x: sk.x, y: sk.y, size: 64, look, harm, picked: look === "now", wait: 1 });
    });
  });
});

let counts = { createCanvas: 0, setTransform: 0, clearRect: 0, drawImage: 0, fillRect: 0, fillStyleSets: 0 };
function makeMockCanvas() {
  counts.createCanvas++;
  return {
    width: 0, height: 0, style: { width: "", height: "", transform: "" },
    getContext: () => ({
      imageSmoothingEnabled: true,
      set fillStyle(_: string) { counts.fillStyleSets++; },
      setTransform: () => { counts.setTransform++; },
      clearRect: () => { counts.clearRect++; },
      drawImage: () => { counts.drawImage++; },
      fillRect: () => { counts.fillRect++; },
      fill: () => {}, beginPath: () => {}, lineTo: () => {}, closePath: () => {},
    }),
  } as any;
}
(globalThis as any).matchMedia = () => Object.assign(new EventTarget(), { matches: false });
(globalThis as any).document = Object.assign(new EventTarget(), { createElement: () => makeMockCanvas() });

function runCase(label: string, opts: { calm: boolean; hz: number; nodes: Torn[]; w: number; h: number; dpr: number; view: { x: number; y: number; k: number } }) {
  simNow = 0; nextId = 1; scheduled.clear();
  (globalThis as any).devicePixelRatio = opts.dpr;
  const main = makeMockCanvas();
  counts = { createCanvas: 0, setTransform: 0, clearRect: 0, drawImage: 0, fillRect: 0, fillStyleSets: 0 };
  const g = mountGlitch(main, () => opts.calm, {} as Palette);
  g.set(opts.nodes);
  g.look(opts.view, opts.w, opts.h);
  g.paint();
  const init = { ...counts };
  counts = { createCanvas: 0, setTransform: 0, clearRect: 0, drawImage: 0, fillRect: 0, fillStyleSets: 0 };
  let raf = 0;
  for (let i = 1; i <= opts.hz * 10; i++) {
    simNow = i * (1000 / opts.hz);
    const b = [...scheduled.entries()]; scheduled.clear();
    for (const [, cb] of b) { raf++; cb(simNow); }
  }
  g.stop();
  return { label, raf, init, loop: counts };
}

console.log("Exact node count:", exactNodes.length);
console.log(JSON.stringify([
  runCase("Empty, Gerak Mati, 60Hz", { calm: true, hz: 60, nodes: [], w: 360, h: 740, dpr: 2, view: { x: 0, y: 0, k: 0.85 } }),
  runCase("Empty, Gerak Hidup, 60Hz", { calm: false, hz: 60, nodes: [], w: 360, h: 740, dpr: 2, view: { x: 0, y: 0, k: 0.85 } }),
  runCase("56 nodes, Gerak Mati, 360x740 k=0.85, 60Hz", { calm: true, hz: 60, nodes: exactNodes, w: 360, h: 740, dpr: 2, view: { x: 680, y: -1010, k: 0.85 } }),
  runCase("56 nodes, Gerak Hidup, 360x740 k=0.85 (at wawasan), 60Hz", { calm: false, hz: 60, nodes: exactNodes, w: 360, h: 740, dpr: 2, view: { x: 680, y: -1010, k: 0.85 } }),
  runCase("56 nodes, Gerak Hidup, 320x568 k=0.85 (at frontend), 60Hz", { calm: false, hz: 60, nodes: exactNodes, w: 320, h: 568, dpr: 2, view: { x: 0, y: 0, k: 0.85 } }),
  runCase("56 nodes, Gerak Hidup, 360x740 k=0.14 (fit all), 60Hz", { calm: false, hz: 60, nodes: exactNodes, w: 360, h: 740, dpr: 2, view: { x: 680, y: -185, k: 0.14 } }),
  runCase("56 nodes, Gerak Hidup, 360x740 k=0.85, 120Hz", { calm: false, hz: 120, nodes: exactNodes, w: 360, h: 740, dpr: 2, view: { x: 680, y: -1010, k: 0.85 } }),
], null, 2));
