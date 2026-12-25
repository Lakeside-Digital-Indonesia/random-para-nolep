/**
 * Concept still: choosing a subject in the learn app, as a modern game menu.
 *   bun assets-src/learn-concept/game-menu.ts <out.png>
 * Needs ../video-factory next to this repo (fonts and jj-engine).
 */
import { copyFileSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import type { DrawOpV2 } from "../../../video-factory/packages/contracts/src/drawlist-v2.ts";
import { requireHeavyLock } from "../../../video-factory/scripts/heavy-lock.ts";

await requireHeavyLock();
const factory = resolve(import.meta.dir, "../../../video-factory");
const plates = resolve(import.meta.dir, "../plates");
const out = resolve(process.argv[2] ?? "game-menu.png");
const [W, H] = [1920, 1080];
type C = [number, number, number];
type M = [number, number, number, number, number, number];
const BLACK: C = [9, 9, 12], COAL: C = [27, 27, 33], WHITE: C = [250, 250, 252], GREY: C = [150, 150, 162], HOT: C = [255, 226, 0], CYAN: C = [71, 255, 255], PINK: C = [255, 86, 224];
const c = (k: C, a = 1): [number, number, number, number] => [...k, a];
const path = (d: string, k: C, a = 1): DrawOpV2 => ({ op: "path", d, fill: { color: c(k, a) } });
const text = (s: string, x: number, y: number, size: number, k: C, id = "display", ls = 0, extra: object = {}): DrawOpV2 => ({ op: "text", text: s, x, y, font: { id, size, ls }, fill: c(k), ...extra }) as DrawOpV2;
const group = (ops: DrawOpV2[], matrix?: M, clip?: string): DrawOpV2 => ({ op: "group", ops, ...(matrix ? { matrix } : {}), ...(clip ? { clip: { path: clip } } : {}) }) as DrawOpV2;
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Lettering leans by shearing about its own baseline. */
const lean = (ops: DrawOpV2[], x: number, y: number, k = -0.24, turn = 0): DrawOpV2 => {
  const [a, b] = [Math.cos(turn), Math.sin(turn)];
  return group(ops, [a, b, k * a - b, k * b + a, x, y]);
};
const slab = (x: number, y: number, w: number, h: number, k = 0.24) => `M${x + h * k} ${y}H${x + w + h * k}L${x + w} ${y + h}H${x}Z`;

/** The pixel cell of the landing page, here as the torn edge between two halves. */
const CELL = 30;
const tear = (shift: number, seed: number) => {
  let d = `M${W + 40} -10V${H + 10}`;
  for (let r = Math.ceil(H / CELL); r >= 0; r--) {
    const y = r * CELL, x = Math.round((1130 + shift - y * 0.36 + (rnd(r, seed) - 0.5) * 150) / CELL) * CELL;
    d += `L${x} ${y + CELL}L${x} ${y}`;
  }
  return `${d}Z`;
};

const ops: DrawOpV2[] = [];
for (const [id, i] of [["cat", 3]] as const) ops.push({ op: "layer", id, ops: [{ op: "image", id: "cat", rect: [0, 0, 760, 760], src: [(i % 2) * 627, Math.floor(i / 2) * 627, 627, 627] }] });
ops.push({ op: "layer", id: "server", ops: [{ op: "image", id: "topics", rect: [20, 20, 250, 250], src: [512, 512, 512, 512] }] });
const sticker = (id: string, matrix: M, border: number): DrawOpV2[] => [
  ...Array.from({ length: 32 }, (_, i): DrawOpV2 => {
    const a = (i / 32) * 2 * Math.PI;
    return { op: "use", id, matrix: [...matrix.slice(0, 4), matrix[4] + border * Math.cos(a), matrix[5] + border * Math.sin(a)] as M, effect: { id: "flat", uniforms: { v: 1 } } } as DrawOpV2;
  }),
  { op: "use", id, matrix } as DrawOpV2,
];
const turned = (deg: number, s: number, x: number, y: number): M => { const a = (deg * Math.PI) / 180; return [s * Math.cos(a), s * Math.sin(a), -s * Math.sin(a), s * Math.cos(a), x, y]; };

// ---------------------------------------------------------------- dark half
ops.push(path(`M0 0H${W}V${H}H0Z`, BLACK));
ops.push({ op: "shader", rect: [0, 0, W, H], effect: { id: "dots", uniforms: { size: 17, ax: 0, ay: 1, lo: 0.3, hi: 1.15, r: 27 / 255, g: 27 / 255, b: 34 / 255 } } } as DrawOpV2);
ops.push(lean([text("LINUX", 0, 0, 560, BLACK, "display", -22, { fill: [0, 0, 0, 0], stroke: { width: 3, color: c([46, 46, 56]) } })], -70, 1010));

// ---------------------------------------------------------------- lit half
ops.push(path(tear(-74, 5), WHITE), path(tear(0, 9), HOT));
ops.push(group([
  { op: "shader", rect: [0, 0, W, H], effect: { id: "dots", uniforms: { size: 24, ax: 0.75, ay: 0.66, lo: 0.8, hi: 1.55, r: 0.035, g: 0.035, b: 0.047 } } } as DrawOpV2,
  lean([text("5", 0, 0, 980, BLACK, "display", 0)], 1010, 742),
], undefined, tear(0, 9)));
// The cat's own shadow, printed in halftone.
ops.push(group([{ op: "use", id: "cat", matrix: turned(-7, 1.24, 1060, 262), effect: { id: "print", uniforms: { size: 13 } } } as DrawOpV2], undefined, tear(0, 9)));
ops.push(...sticker("cat", turned(-7, 1.0, 1150, 292), 13));
ops.push(...sticker("server", turned(11, 0.92, 1668, 26), 9));

// ---------------------------------------------------------------- tape
const tape = (y: number, turn: number, back: C, ink: C, words: string) => {
  const a = (turn * Math.PI) / 180;
  ops.push(group([path(`M-200 0H2400V62H-200Z`, back), text(words.repeat(6), -120, 45, 38, ink, "display", 1)], [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 900, y]));
};
tape(1034, -9.5, BLACK, HOT, "LINUX & SERVER  ///  ");
tape(1090, -5, WHITE, BLACK, "MASUK LEWAT TERMINAL  ///  ");

// ---------------------------------------------------------------- brand and title
const emblem = readFileSync(resolve(import.meta.dir, "../../apps/landing/src/assets/emblem.svg"), "utf8");
ops.push(group([...emblem.matchAll(/<path([^>]*) d="([^"]+)"/g)].map(([, attrs, d]) => path(d!, attrs!.includes("ff56e0") ? PINK : CYAN)), [1.3, 0, 0, 1.3, 64, 44]));
ops.push(lean([text("RANDOM PARA NOLEP", 0, 0, 32, WHITE, "display", -1)], 146, 82));
ops.push(lean([text("PILIH BIDANG", 0, 0, 104, WHITE, "display", -5)], 74, 214));

// ---------------------------------------------------------------- the list
const fields = ["PROGRAMMING", "WEB", "NETWORKING", "CYBERSECURITY", "LINUX & SERVER", "AI & ML"];
let y = 270;
fields.forEach((name, i) => {
  const on = i === 4, h = on ? 158 : 74, x = 74 + (on ? -40 : i * 9);
  if (on) {
    ops.push(path(slab(x - 60, y + 16, 1032, h), HOT), path(slab(x - 60, y, 1010, h), WHITE));
    ops.push(lean([text(name, 0, 0, 114, BLACK, "display", -6)], x + 88, y + 118));
    ops.push(path(slab(x - 60, y, 104, h), BLACK), lean([text("05", 0, 0, 52, HOT, "display", -2)], x - 8, y + 98));
  } else {
    ops.push(text(`0${i + 1}`, x + 6, y + 50, 26, GREY, "mono"));
    ops.push(lean([text(name, 0, 0, 58, i < 2 ? WHITE : [205, 205, 214], "display", -2)], x + 76, y + 56));
  }
  y += h + (on ? 30 : 6);
});

// ---------------------------------------------------------------- what happens next
ops.push(path(slab(60, 962, 600, 82), HOT));
ops.push(lean([text("MULAI BELAJAR", 0, 0, 50, BLACK, "display", -1)], 108, 1020));
for (let k = 0; k < 3; k++) ops.push(path(`M${534 + k * 34} 984h20l22 20l-22 20h-20l22 -20Z`, BLACK));
ops.push(text("Materi pertama:", 74, 928, 28, GREY, "strong"), text("Navigasi terminal", 292, 928, 28, WHITE, "strong"));

const fonts = resolve(factory, "packages/explainer-scenes/assets/fonts");
const manifest = {
  version: 2, width: W, height: H, fps: 60, frames: 1,
  fonts: { display: { file: `${fonts}/chakra-petch-700.ttf` }, mono: { file: `${fonts}/ibm-plex-mono-600.ttf` }, strong: { file: `${fonts}/ibm-plex-sans.ttf`, axes: { wght: 600 } } },
  fallbackFonts: [],
  images: { cat: { file: `${plates}/mascot.png` }, topics: { file: `${plates}/topics.png` } },
  effects: {
    flat: { sksl: "uniform shader image; uniform float v; half4 main(float2 p){ half a=image.eval(p).a; a=smoothstep(.35,.65,a); return half4(half3(v)*a,a); }" },
    // Dots on a 45 degree screen that grow along (ax, ay).
    dots: { sksl: `uniform float size; uniform float ax; uniform float ay; uniform float lo; uniform float hi; uniform float r; uniform float g; uniform float b;
half4 main(float2 p){ float2 q=float2(p.x+p.y,p.y-p.x)*.7071; float2 f=(fract(q/size)-.5)*size; float k=clamp((p.x/${W}.*ax+p.y/${H}.*ay-lo)/(hi-lo),0.,1.); float a=smoothstep(.8,-.8,length(f)-size*.62*k); if(k<=0.)a=0.; return half4(half3(r,g,b)*a,a); }` },
    print: { sksl: `uniform shader image; uniform float size;
half4 main(float2 p){ float2 q=float2(p.x+p.y,p.y-p.x)*.7071; float2 m=(floor(q/size)+.5)*size; float2 at=float2(m.x-m.y,m.x+m.y)*.7071; half4 s=image.eval(at); float l=dot(float3(s.rgb),float3(.3,.6,.1)); float rad=size*.68*(1.-.75*l)*step(.5,float(s.a)); float a=smoothstep(.8,-.8,length(q-m)-rad); return half4(half3(.035,.035,.047)*a,a); }` },
  },
};
const dir = mkdtempSync(`${tmpdir()}/learn-`);
const run = Bun.spawnSync([resolve(factory, "workers/jj-engine/.venv/bin/jj"), "drawlist", "--frames-dir", dir], {
  stdin: Buffer.from(`${JSON.stringify(manifest)}\n${JSON.stringify({ f: 0, ops })}\n`),
});
if (run.exitCode) throw new Error(run.stderr.toString().slice(-3000));
copyFileSync(`${dir}/00000.png`, out);
console.log(out);
