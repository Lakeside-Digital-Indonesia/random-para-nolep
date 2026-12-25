/** Cybercore with glitch art: a wrong commit breaks the picture, the right command repairs it. */
import { resolve } from "node:path";
import { requireHeavyLock } from "../../../video-factory/scripts/heavy-lock.ts";
import { BLACK, brand, type C, CYAN, fill, fit, group, H, icon, line, lines, type Op, picture, PINK, pose, rect, render, rnd, slab, sticker, turn, type, W, WHITE } from "./kit.ts";

await requireHeavyLock();
const RED: C = [255, 52, 74], DEEP: C = [14, 10, 58];

const scene = (fixed: boolean): Op[] => {
  const word = fixed ? "PULIH" : "RUSAK";
  const world: Op[] = [
    ...picture("city", [-90, -50, 2100, 1182], { effect: { id: "night", uniforms: { mixin: 0.16 } } }),
    type(word, 610, 440, fit(word, 1130), fixed ? CYAN : PINK, { sy: 1.25, lean: 0.24 }),
    type(word, 598, 428, fit(word, 1130), WHITE, { sy: 1.25, lean: 0.24 }),
    ...sticker("cat", [0, 0, 860, 860], pose(fixed ? 2 : 1), 13, DEEP, turn(-4, 960, 236)),
    ...sticker("topics", [0, 0, 250, 250], icon(1), 9, DEEP, turn(10, 1640, 330)),
  ];
  const ops: Op[] = [
    { op: "layer", id: "world", ops: world },
    { op: "use", id: "world", effect: { id: "glitch", uniforms: { k: fixed ? 0 : 0.7, bits: 1, keep: 560 } } } as Op,
  ];
  // Everything to be read stays whole: only the world breaks.
  ops.push(fill(slab(-300, 0, 900, 96, 0.24), BLACK), ...brand(48, 24, WHITE, 1.1));
  const x = 56, y = 404;
  ops.push(fill(`M0 ${y}H838L878 ${y + 40}V1014H40L0 974Z`, BLACK));
  ops.push(fill(rect(0, y, 14, 570), fixed ? CYAN : RED));
  ops.push(type(fixed ? "BERES. WEB-NYA HIDUP LAGI." : "COMMIT D BIKIN WEB RUSAK.", x, y + 82, 54, fixed ? CYAN : WHITE, { ls: -2 }));
  ops.push(...lines(fixed
    ? ["Revert bikin commit baru yang membatalkan D.", "Riwayat temanmu tetap aman."]
    : ["Commit-nya sudah di-push, dan temanmu sudah", "menariknya. Perbaiki tanpa mengacak riwayat."], x, y + 138, 32, WHITE, { lead: 1.42 }));
  const keys: [string, string][] = [["git revert HEAD", "Batalkan lewat commit baru"], ["git reset --hard HEAD~1", "Hapus commit dari riwayat"]];
  keys.forEach(([command, note], i) => {
    const on = fixed && i === 0, off = fixed && i === 1, ky = y + 222 + i * 134;
    ops.push(fill(slab(x, ky, 740, 116), on ? CYAN : off ? [38, 38, 46] : WHITE));
    const k: C = off ? [168, 168, 180] : BLACK;
    ops.push(type(String(i + 1), x + 46, ky + 84, 76, on ? BLACK : off ? k : [70, 50, 235], { lean: 0.24 }));
    ops.push(type(command, x + 122, ky + 54, 34, k, { font: "mono" }), type(note, x + 122, ky + 92, 26, k, { font: "strong" }));
    if (on) ops.push(line(`M${x + 652} ${ky + 58}l20 20l38 -44`, BLACK, 12, { cap: "square" }));
  });
  // The picture's health is the feedback.
  ops.push(type("KONDISI WEB", x, y + 542, 30, WHITE));
  for (let i = 0; i < 16; i++) ops.push(fill(slab(x + 230 + i * 29, y + 518, 20, 28), i < (fixed ? 16 : 3) ? (fixed ? CYAN : RED) : [52, 52, 62]));
  if (!fixed) for (let i = 0; i < 26; i++) {
    const cx = 800 + Math.floor(rnd(i, 1) * 12) * 24, cy = y - 60 + Math.floor(rnd(i, 2) * 36) * 18;
    if (cx > 838 || cy < y - 10) ops.push(fill(rect(cx, cy, 24 * (1 + Math.floor(rnd(i, 3) * 4)), 18), [CYAN, PINK, WHITE, DEEP][Math.floor(rnd(i, 4) * 4)]!));
  }
  return ops;
};
render([{ name: "11-glitch-rusak", build: () => scene(false) }, { name: "11-glitch-pulih", build: () => scene(true) }], resolve(import.meta.dir, "styles"));
console.log("done");
