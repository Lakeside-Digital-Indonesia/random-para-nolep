/**
 * One still of the learn app in the "white world", drawn by jj-engine.
 *   bun assets-src/learn-concept/frame.ts <out.png>
 * Needs ../video-factory next to this repo (motion kit, fonts, jj).
 */
import { mkdirSync, mkdtempSync, copyFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import type { DrawOpV2 } from "../../../video-factory/packages/contracts/src/drawlist-v2.ts";
import { tubeEffects, tubeOps } from "../../../video-factory/packages/motion-kit/src/effects/tube-screen.ts";
import { circlePoints, FLAT_VIEW, FlatMachine, flatProjector, type Point3 } from "../../../video-factory/packages/motion-kit/src/layout/flat-machine.ts";
import { blockExtrude, blockText, blockWidth } from "../../../video-factory/packages/motion-kit/src/typography/block-type.ts";
import { requireHeavyLock } from "../../../video-factory/scripts/heavy-lock.ts";

await requireHeavyLock();
const factory = resolve(import.meta.dir, "../../../video-factory");
const plates = resolve(import.meta.dir, "../plates");
const out = resolve(process.argv[2] ?? "learn-concept.png");
const [W, H] = [1920, 1080];

type C = [number, number, number];
const PAPER: C = [252, 252, 254], INK: C = [20, 17, 58], INDIGO: C = [58, 48, 232], HOT: C = [255, 52, 122], CYAN: C = [71, 255, 255], FOG: C = [229, 230, 241];
const c = (k: C, a = 1): [number, number, number, number] => [...k, a];
const path = (d: string, k: C, a = 1): DrawOpV2 => ({ op: "path", d, fill: { color: c(k, a) } });
const line = (d: string, k: C, width: number, dash?: number[]): DrawOpV2 => ({ op: "path", d, stroke: { color: c(k), width, ...(dash ? { dash } : {}) } });
const text = (s: string, x: number, y: number, size: number, k: C, id = "sans", ls = 0): DrawOpV2 => ({ op: "text", text: s, x, y, font: { id, size, ls }, fill: c(k) });
const group = (ops: DrawOpV2[], o: object = {}): DrawOpV2 => ({ op: "group", ops, ...o }) as DrawOpV2;
const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
/** Everything leans by the display face's own slant. */
const LEAN = 0.29;
const slab = (x: number, y: number, w: number, h: number) => `M${x + h * LEAN} ${y}H${x + w + h * LEAN}L${x + w} ${y + h}H${x}Z`;

const ops: DrawOpV2[] = [];
// ---------------------------------------------------------------- night, seen through the slats
ops.push(...tubeOps({ id: "night", t: 1, spill: 0.6, ops: [
  path(`M0 0H${W}V${H}H0Z`, [14, 12, 60]),
  { op: "image", id: "city", rect: [800, -70, 1660, 934] },
] }));
ops.push({ op: "layer", id: "cat", ops: [{ op: "image", id: "cat", rect: [1392, 168, 560, 560], src: [0, 627, 627, 627] }] });

// ---------------------------------------------------------------- paper
ops.push(path(`M0 0H${W}V${H}H0Z`, PAPER));
for (const [x, y, w, h] of [[640, -40, 150, 520], [360, 560, 120, 420], [960, 620, 190, 420]] as const) ops.push(path(slab(x, y, w, h), FOG));
for (let i = 0; i < 17; i++) {
  const x = 560 + rnd(i, 1) * 760, y = 90 + rnd(i, 2) * 740, l = 26 + 150 * rnd(i, 3) ** 2;
  ops.push(line(`M${x} ${y}l${-l * LEAN} ${l}`, rnd(i, 4) > 0.7 ? HOT : INK, rnd(i, 5) > 0.8 ? 11 : 3));
}
const edge = 1420;
const wedge = (x: number, w: number) => slab(x - H * LEAN, 0, w, H);
ops.push(group([{ op: "use", id: "night" }], { clip: { path: [wedge(edge, 900), wedge(edge - 34, 22), wedge(edge - 62, 14), wedge(edge - 84, 7)].join("") } }));

// ---------------------------------------------------------------- the machine: a track of commits
const tones = {
  ink: [[58, 53, 122], [32, 28, 84], [18, 15, 54]],
  indigo: [[104, 96, 255], [66, 56, 236], [42, 34, 178]],
  hot: [[255, 104, 158], [255, 52, 122], [206, 24, 92]],
  paper: [[255, 255, 255], [226, 227, 242], [196, 198, 224]],
  cyan: [[128, 255, 255], [46, 224, 236], [20, 164, 190]],
} as const;
const proj = flatProjector({ ...FLAT_VIEW, roll: -0.2, zoom: 104, at: [3.1, 0.5, 0.8], px: 968, py: 524 });
const m = new FlatMachine(proj, tones as never) as FlatMachine<keyof typeof tones>;
const label = (s: string, size: number, k: C, w: number) => (_: unknown, a: [number, number, number, number, number, number]): DrawOpV2[] =>
  [{ op: "group", matrix: a, ops: blockText(s, w / 2, w / 2 + size / 2, size, c(k), { align: 0.5 }) }];
// Large flat parts sort badly by their centres, so the floor pieces are pushed back.
m.box([-0.3, 0, -0.15], [7.1, 0.28, 1.9], "ink", { bias: -20 });
m.box([-0.3, 0.28, -0.15], [7.1, 0.1, 0.16], "paper", { bias: -19 });
m.box([-0.3, 0.28, 1.59], [7.1, 0.1, 0.16], "paper", { bias: 0.4 });
["A", "B", "C"].forEach((s, i) => m.box([i * 1.62, 0.28, 0.2], [1.2, 0.62, 1.2], "indigo", { bias: 0.1, on: label(s, 0.62, [255, 255, 255], 1.2) }));
// The empty place the last commit came from.
m.box([4.86, 0.28, 0.2], [1.2, 0.03, 1.2], "cyan", { bias: 0.1 });
// Lifted off, still whole.
m.box([4.86, 2.15, 0.2], [1.2, 0.62, 1.2], "hot", { bias: 1.5, on: label("D", 0.62, [255, 255, 255], 1.2) });
// Its files wait in the tray.
m.box([2.5, 0, 2.5], [3.3, 0.16, 1.35], "ink", { bias: -20 });
[0, 1, 2].forEach((i) => m.box([2.68 + i * 1.02, 0.16, 2.68], [0.86, 0.2, 0.98], i === 1 ? "cyan" : "paper", { bias: 0.1, on: (_, a) => [{ op: "group", matrix: a, ops: [0.24, 0.44, 0.64].map((y, k): DrawOpV2 => ({ op: "path", d: `M0.16 ${y}h${[0.54, 0.4, 0.48][k]}v0.09h${-[0.54, 0.4, 0.48][k]!}z`, fill: { color: c(i === 1 ? INK : INDIGO) } })) }] }));
// End stops of the track.
for (const z of [0.2, 1.4]) m.prism("y", circlePoints(0.14), [6.55, 0.28, z], 0.5, "cyan", { bias: 1 });
ops.push(...m.draw());
// Which way the block went.
const up = proj.pt([5.46, 2.1, 0.8] as Point3), down = proj.pt([5.46, 0.34, 0.8] as Point3);
ops.push(line(`M${down[0]} ${down[1]}L${up[0]} ${up[1]}`, HOT, 6, [16, 12]));
const top = proj.pt([5.46, 3.05, 0.8] as Point3);
for (let k = 0; k < 2; k++) ops.push(path(`M${top[0] - 34} ${top[1] - 62 - k * 34}l34 -30l34 30v24l-34 -30l-34 30Z`, HOT));

// ---------------------------------------------------------------- the cat, cut out as a sticker
for (let i = 0; i < 28; i++) {
  const a = (i / 28) * 2 * Math.PI;
  ops.push({ op: "use", id: "cat", matrix: [1, 0, 0, 1, 11 * Math.cos(a), 11 * Math.sin(a)], effect: { id: "white" } } as DrawOpV2);
}
ops.push({ op: "use", id: "cat" });

// ---------------------------------------------------------------- top line
const emblem = readFileSync(resolve(import.meta.dir, "../../apps/landing/src/assets/emblem.svg"), "utf8");
const marks = [...emblem.matchAll(/<path([^>]*) d="([^"]+)"/g)];
ops.push(path(slab(-40, 0, 610, 86), INK));
ops.push(group(marks.map(([, attrs, d]) => path(d!, attrs!.includes("ff56e0") ? HOT : CYAN)), { matrix: [1.25, 0, 0, 1.25, 56, 18] }));
ops.push(text("RANDOM PARA NOLEP", 134, 56, 34, [255, 255, 255], "display", -1));
ops.push(...blockText("GIT", 640, 62, 38, c(INK)));
for (let i = 0; i < 12; i++) ops.push(path(slab(780 + i * 26, 26, 17, 36), i < 4 ? HOT : [204, 206, 226]));
ops.push(text("Soal 4 dari 12", 1116, 54, 24, INK, "strong"));

// ---------------------------------------------------------------- the question
ops.push(...blockExtrude("UNDO", 72, 322, 168, INK, [180, 182, 214], 12, 12));
ops.push(...blockExtrude("COMMIT", 72, 438, 82, HOT, [150, 14, 70], 7, 7));
["Commit D salah, tapi belum", "di-push. File-nya mau tetap", "siap buat di-commit lagi."].forEach((s, i) => ops.push(text(s, 72, 536 + i * 44, 33, INK, "strong")));

// ---------------------------------------------------------------- three keys
ops.push(path(`M0 846H${W}V${H}H0Z`, INK));
ops.push(path(`M0 836H${W}V846H0Z`, HOT));
const keys = [
  ["1", "git reset --soft HEAD~1", "Mundur satu commit, file tetap siap"],
  ["2", "git revert HEAD", "Bikin commit baru yang membatalkan"],
  ["3", "git reset --hard HEAD~1", "Mundur, perubahan ikut hilang"],
] as const;
keys.forEach(([n, command, note], i) => {
  const on = i === 0, x = 44 + i * 622, y = on ? 800 : 884, h = on ? 232 : 148;
  ops.push(path(slab(x + 10, y + 12, 572, h), on ? [120, 8, 54] : [8, 6, 30]));
  ops.push(path(slab(x, y, 572, h), on ? HOT : [255, 255, 255]));
  const lead = x + h * LEAN + 14;
  ops.push(...blockText(n, lead, y + (on ? 116 : 78), on ? 80 : 46, c(on ? [255, 255, 255] : INDIGO)));
  const tx = on ? x + 58 : lead + 78;
  ops.push(text(command, tx, y + (on ? 170 : 62), on ? 35 : 29, INK, "mono"));
  ops.push(text(note, tx, y + (on ? 207 : 104), 24, INK, "strong"));
  if (on) for (let k = 0; k < 3; k++) ops.push(path(`M${x + 420 + k * 40} ${y + 44}h26l30 34l-30 34h-26l30 -34Z`, [255, 255, 255]));
});

const fonts = resolve(factory, "packages/explainer-scenes/assets/fonts");
const manifest = {
  version: 2, width: W, height: H, fps: 60, frames: 1,
  fonts: {
    display: { file: `${fonts}/chakra-petch-700.ttf` },
    mono: { file: `${fonts}/ibm-plex-mono-600.ttf` },
    sans: { file: `${fonts}/ibm-plex-sans.ttf` },
    strong: { file: `${fonts}/ibm-plex-sans.ttf`, axes: { wght: 600 } },
  },
  fallbackFonts: [],
  images: { city: { file: `${plates}/skyline.png` }, cat: { file: `${plates}/mascot.png` } },
  effects: { ...tubeEffects(W, H), white: { sksl: "uniform shader image; half4 main(float2 p){ half a=image.eval(p).a; return half4(a); }" } },
};
const dir = mkdtempSync(`${tmpdir()}/learn-`);
const run = Bun.spawnSync([resolve(factory, "workers/jj-engine/.venv/bin/jj"), "drawlist", "--frames-dir", dir], {
  stdin: Buffer.from(`${JSON.stringify(manifest)}\n${JSON.stringify({ f: 0, ops })}\n`),
});
if (run.exitCode) throw new Error(run.stderr.toString().slice(-3000));
mkdirSync(resolve(out, ".."), { recursive: true });
copyFileSync(`${dir}/00000.png`, out);
console.log(out);
