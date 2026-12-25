/**
 * Ten style candidates for the learn app, each on the screen it suits best.
 *   bun assets-src/learn-concept/styles.ts [name ...]
 */
import { resolve } from "node:path";
import { requireHeavyLock } from "../../../video-factory/scripts/heavy-lock.ts";
import { BLACK, brand, type C, circle, CYAN, type Effect, fill, fit, type Frame, group, H, icon, ink, line, lines, type Op, picture, PINK, poly, pose, rect, render, rnd, shade, slab, sticker, turn, type, W, WHITE, widthOf } from "./kit.ts";

await requireHeavyLock();
const YELLOW: C = [255, 226, 0];

// ================================================================ modern brutalism: home
const brutal = (): Op[] => {
  const ops: Op[] = [fill(rect(0, 0, W, H), WHITE)];
  const cell = (x: number, y: number, w: number, h: number, k: C, inner: Op[]) => ops.push(fill(rect(x, y, w, h), k), group(inner, { clip: rect(x, y, w, h) }), line(rect(x, y, w, h), BLACK, 8));
  cell(0, 0, 1330, 96, BLACK, brand(36, 22, WHITE, 1.05));
  cell(1330, 0, 590, 96, WHITE, [type("RABU 23 DESEMBER", 1370, 62, 38, BLACK)]);
  cell(0, 96, 1330, 520, CYAN, [
    type("LANJUT", -14, 520, fit("LANJUT", 1360), BLACK, { ls: 0 }),
    type("Terakhir: undo commit di Git", 40, 580, 36, BLACK, { font: "strong" }),
  ]);
  cell(1330, 96, 590, 330, WHITE, [type("04", 1352, 396, 292, BLACK, { ls: -12 }), type("DARI", 1722, 268, 46, BLACK), type("12", 1718, 396, 128, BLACK), type("MATERI GIT", 1366, 160, 46, BLACK)]);
  cell(1330, 426, 590, 190, BLACK, [type("BUKA", 1366, 576, 156, CYAN, { ls: -4 }), fill("M1786 474h42l54 47l-54 47h-42l54 -47Z", CYAN)]);
  const rows: [string, string, number][] = [["PROGRAMMING", "9 / 20", 0.45], ["WEB", "3 / 18", 0.17], ["NETWORKING", "BELUM", 0], ["LINUX & SERVER", "1 / 16", 0.06]];
  rows.forEach(([name, count, part], i) => {
    const y = 616 + i * 116;
    cell(0, y, 1330, 116, WHITE, [fill(rect(0, y, 1330 * part, 116), CYAN), type(name, 36, y + 84, 82, BLACK, { ls: -2 }), type(count, 1290, y + 80, 58, BLACK, { align: 1 })]);
  });
  cell(1330, 616, 590, 464, PINK, [
    ...picture("cat", [1470, 764, 440, 440], { src: pose(1) }),
    type("SALAH 2X", 1360, 712, 74, BLACK, { ls: -2 }), type("Ulangi: reset atau revert?", 1362, 758, 29, BLACK, { font: "strong" }),
  ]);
  return ops;
};

// ================================================================ manga: a lesson page
const manga = (): Op[] => {
  const ops: Op[] = [fill(rect(0, 0, W, H), WHITE)];
  const ANGRY = CYAN;
  const panel = (p: [number, number][], inner: Op[]) => ops.push(group(inner, { clip: poly(p) }), line(poly(p), BLACK, 9, { join: "miter" }));
  const rays = (x: number, y: number, r: number, n: number, seed: number): Op[] => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI + rnd(i, seed) * 0.06, s = r * (0.9 + 0.5 * rnd(i, seed + 1)), w = 0.006 + 0.016 * rnd(i, seed + 2);
    return fill(poly([[x + s * Math.cos(a), y + s * Math.sin(a)], [x + 2200 * Math.cos(a - w), y + 2200 * Math.sin(a - w)], [x + 2200 * Math.cos(a + w), y + 2200 * Math.sin(a + w)]]), BLACK);
  });
  const balloon = (x: number, y: number, w: number, h: number, tx: number, ty: number, words: string[], size: number): Op[] => {
    const d = `M${x - w / 2} ${y}C${x - w / 2} ${y - h * 0.68} ${x + w / 2} ${y - h * 0.68} ${x + w / 2} ${y}C${x + w / 2} ${y + h * 0.68} ${x - w / 2} ${y + h * 0.68} ${x - w / 2} ${y}Z`;
    const tail = poly([[x - 34, y + h * 0.3], [tx, ty], [x + 34, y + h * 0.3]]);
    return [line(d, BLACK, 12), line(tail, BLACK, 12, { join: "round" }), fill(d, WHITE), fill(tail, WHITE), ...lines(words, x, y - ((words.length - 1) * size * 1.25) / 2 + size * 0.34, size, BLACK, { align: 0.5, lead: 1.25 })];
  };
  const grey: Effect = { id: "manga", uniforms: { size: 9 } };
  panel([[36, 36], [1010, 36], [900, 560], [36, 560]], [
    ...rays(470, 330, 340, 90, 3), ...picture("cat", [220, 96, 500, 500], { src: pose(1), effect: grey }),
    ...balloon(748, 172, 420, 190, 640, 330, ["Commit-ku salah!", "Belum di-push sih..."], 33),
  ]);
  panel([[1040, 36], [1884, 36], [1884, 420], [958, 420]], [
    fill(rect(900, 0, 1100, 500), BLACK), shade("dots", { size: 20, ax: 0, ay: 2.4, lo: 0.2, hi: 1.3, ...ink([60, 60, 70]) }, [900, 0, 1020, 430]),
    type("git reset", 1086, 196, 138, ANGRY, { font: "mono", ls: -6 }), type("--soft HEAD~1", 1062, 330, 104, WHITE, { font: "mono", ls: -5 }),
  ]);
  const block = (x: number, y: number, s: string, k: C, t: C): Op[] => [fill(rect(x + 10, y + 10, 118, 118), BLACK), fill(rect(x, y, 118, 118), k), line(rect(x, y, 118, 118), BLACK, 7), type(s, x + 59, y + 90, 88, t, { align: 0.5 })];
  panel([[952, 450], [1884, 450], [1884, 800], [878, 800]], [
    ...["A", "B", "C"].flatMap((s, i) => [...(i ? [line(`M${1010 + i * 176 - 58} 660h58`, BLACK, 9)] : []), ...block(1010 + i * 176, 600, s, WHITE, BLACK)]),
    line("M1480 660h58", BLACK, 9, { dash: [14, 10] }), line(rect(1538, 600, 118, 118), BLACK, 6, { dash: [14, 10] }), ...block(1640, 480, "D", ANGRY, BLACK),
    type("Commit D dilepas.", 1010, 540, 38, BLACK, { font: "strong" }), type("HEAD mundur ke C.", 1010, 772, 34, BLACK, { font: "strong" }),
  ]);
  panel([[36, 592], [892, 592], [850, 800], [850, 1044], [36, 1044]], [
    fill(rect(0, 560, 940, 520), ANGRY), ...rays(420, 830, 330, 70, 8), ...picture("cat", [70, 604, 520, 520], { src: pose(2), effect: grey }),
    type("KLIK!", 540, 716, 104, WHITE, { lean: 0.24, rot: -7, outline: 24 }), type("KLIK!", 540, 716, 104, BLACK, { lean: 0.24, rot: -7 }),
  ]);
  panel([[880, 830], [1884, 830], [1884, 1044], [880, 1044]], [
    fill(rect(880, 830, 1010, 220), WHITE), type("File-nya masih ada.", 924, 928, 74, BLACK, { ls: -2 }), type("Semua tetap siap, tinggal commit ulang.", 926, 994, 38, BLACK, { font: "strong" }),
  ]);
  return ops;
};

// ================================================================ mecha HUD: a simulation
const hud = (): Op[] => {
  const BG: C = [7, 9, 12], RED: C = [255, 58, 48], AMBER: C = [255, 176, 32], DIM: C = [92, 104, 116];
  const ops: Op[] = [fill(rect(0, 0, W, H), BG)];
  for (let x = 60; x < W; x += 60) ops.push(line(`M${x} 0V${H}`, [20, 26, 32], 1));
  for (let y = 0; y < H; y += 60) ops.push(line(`M0 ${y}H${W}`, [20, 26, 32], 1));
  const [cx, cy] = [610, 560];
  for (const [r, w, k, dash] of [[404, 3, CYAN, undefined], [376, 14, CYAN, [3, 13]], [330, 2, DIM, undefined], [250, 2, DIM, [40, 14]]] as const) ops.push(line(circle(cx, cy, r), k, w, dash ? { dash } : {}));
  ops.push(line(`M${cx - 404 * Math.cos(0.5)} ${cy - 404 * Math.sin(0.5)}A404 404 0 0 1 ${cx + 404 * Math.cos(1.2)} ${cy - 404 * Math.sin(1.2)}`, AMBER, 20));
  ops.push(line(`M${cx - 520} ${cy}H${cx - 418}M${cx + 418} ${cy}H${cx + 520}M${cx} ${cy - 470}V${cy - 418}M${cx} ${cy + 418}V${cy + 470}`, CYAN, 3));
  // Commits as nodes; the last one is the target.
  const hex = (x: number, y: number, r: number) => poly(Array.from({ length: 6 }, (_, i): [number, number] => [x + r * Math.cos((i * Math.PI) / 3), y + r * Math.sin((i * Math.PI) / 3)]));
  ops.push(line(`M${cx - 250} ${cy + 80}L${cx - 90} ${cy + 20}L${cx + 70} ${cy - 40}`, CYAN, 5), line(`M${cx + 70} ${cy - 40}L${cx + 230} ${cy - 110}`, RED, 5, { dash: [12, 9] }));
  [["A", -250, 80], ["B", -90, 20], ["C", 70, -40]].forEach(([s, x, y]) => ops.push(fill(hex(cx + +x!, cy + +y!, 58), BG), line(hex(cx + +x!, cy + +y!, 58), CYAN, 5), type(String(s), cx + +x!, cy + +y! + 20, 58, CYAN, { align: 0.5 })));
  ops.push(fill(hex(cx + 230, cy - 110, 74), RED), type("D", cx + 230, cy - 84, 76, BG, { align: 0.5 }));
  ops.push(line(`M${cx + 130} ${cy - 160}v-50h50M${cx + 280} ${cy - 210}h50v50M${cx + 330} ${cy - 60}v50h-50M${cx + 180} ${cy - 10}h-50v-50`, AMBER, 6));
  ops.push(type("HEAD", cx + 24, cy + 60, 34, CYAN), line(`M${cx + 70} ${cy + 24}v-2`, CYAN, 3));
  ops.push(type("TARGET: COMMIT D", cx - 130, cy + 220, 42, AMBER), type("BELUM DI-PUSH", cx - 130, cy + 268, 42, WHITE));
  // Header
  ops.push(...brand(44, 34, WHITE), type("SIMULASI 04", 1160, 82, 60, WHITE, { ls: -1 }), type("AMAN DICOBA", 1876, 78, 38, CYAN, { align: 1 }), line("M44 118H1876", CYAN, 3));
  // Terminal
  ops.push(line("M1160 160H1876V600H1204L1160 556Z", CYAN, 3), fill("M1160 160H1500L1470 208H1160Z", CYAN), type("TERMINAL", 1184, 197, 36, BG));
  const log: [string, C][] = [["$ git log --oneline", WHITE], ["d4a91c2 D: salah file", RED], ["7be03f1 C: tambah halaman soal", DIM], ["$ git reset --soft HEAD~1", WHITE], ["$ git status --short", WHITE], ["A  soal.html", CYAN], ["M  index.html", CYAN]];
  log.forEach(([s, k], i) => ops.push(type(s, 1196, 268 + i * 48, 31, k, { font: "mono" })));
  ops.push(fill(rect(1196, 576, 18, 4), CYAN));
  // State, then the one real danger.
  ["HISTORY", "STAGED", "FILE KERJA"].forEach((s, i) => {
    const y = 676 + i * 62, lit = [3, 8, 8][i]!;
    ops.push(type(s, 1160, y, 38, WHITE));
    for (let k = 0; k < 8; k++) ops.push(fill(slab(1420 + k * 42, y - 30, 30, 32), k < lit ? (i ? CYAN : AMBER) : [34, 42, 50]));
    ops.push(type(["-1", "AMAN", "AMAN"][i]!, 1876, y, 34, i ? CYAN : AMBER, { align: 1 }));
  });
  const stripes = Array.from({ length: 30 }, (_, i) => fill(slab(1130 + i * 56, 858, 28, 178, 0.6), RED));
  ops.push(group([fill(rect(1160, 858, 716, 178), [60, 10, 10]), ...stripes], { clip: rect(1160, 858, 716, 178) }), fill(rect(1184, 882, 668, 130), BG));
  ops.push(type("JANGAN PAKAI --hard", 1212, 940, 50, RED), type("Perubahan yang belum di-commit ikut hilang.", 1214, 986, 27, WHITE, { font: "strong" }));
  ops.push(shade("scan", { a: 0.16 }));
  return ops;
};

// ================================================================ photocopied zine: your own notes
const zine = (): Op[] => {
  const RED: C = [226, 38, 44], TONER: C = [22, 22, 24];
  const ops: Op[] = [shade("paper", { r: 0.8, g: 0.79, b: 0.76, k: 1.2 })];
  const torn = (x: number, y: number, w: number, h: number, seed: number) => {
    const p: [number, number][] = [];
    const n = 34;
    for (let i = 0; i <= n; i++) p.push([x + (w * i) / n, y + (rnd(i, seed) - 0.5) * 16]);
    for (let i = 0; i <= n / 2; i++) p.push([x + w + (rnd(i, seed + 1) - 0.5) * 16, y + (h * i) / (n / 2)]);
    for (let i = n; i >= 0; i--) p.push([x + (w * i) / n, y + h + (rnd(i, seed + 2) - 0.5) * 20]);
    for (let i = n / 2; i >= 0; i--) p.push([x + (rnd(i, seed + 3) - 0.5) * 16, y + (h * i) / (n / 2)]);
    return poly(p);
  };
  const scrap = (x: number, y: number, w: number, h: number, deg: number, k: C, seed: number, inner: Op[]) => ops.push(group([fill(torn(12, 14, w, h, seed), [60, 58, 56], 0.45), fill(torn(0, 0, w, h, seed), k), ...inner], { matrix: turn(deg, x, y) }));
  const tape = (x: number, y: number, deg: number, w = 170) => ops.push(group([fill(rect(-w / 2, -26, w, 52), [236, 222, 150], 0.82)], { matrix: turn(deg, x, y) }));
  ops.push(...picture("together", [1010, 40, 900, 600], { effect: { id: "copy", uniforms: { cut: 0.42 } }, clip: torn(1010, 60, 870, 560, 41) }));
  // Cut-out capitals, each from a different page.
  const word = "CATATANKU";
  [...word].forEach((s, i) => {
    const size = 168 + 46 * rnd(i, 4), w = widthOf(s, size) + 30, dark = rnd(i, 6) > 0.52, red = i === 4;
    const x = 64 + i * 124 + (i > 4 ? 4 : 0), y = 292 + (rnd(i, 7) - 0.5) * 46;
    ops.push(group([fill(rect(-w / 2, -size * 0.86, w, size * 1.02), red ? RED : dark ? TONER : [246, 244, 236]), type(s, 0, 0, size, dark || red ? [246, 244, 236] : TONER, { align: 0.5 })], { matrix: turn((rnd(i, 8) - 0.5) * 13, x + 50, y) }));
  });
  scrap(70, 408, 800, 420, -1.6, [246, 244, 238], 11, [
    type("undo commit", 44, 96, 72, TONER, { ls: -2 }), line("M44 118C200 108 330 128 498 112", RED, 9, { cap: "round" }),
    ...lines(["Belum di-push: git reset --soft HEAD~1", "Udah di-push: git revert", "Jangan --hard kalau masih ada", "yang belum di-commit!"], 46, 190, 38, TONER, { lead: 1.46 }),
    line("M44 372C200 366 320 380 452 370", RED, 7, { cap: "round" }),
  ]);
  tape(170, 408, -34); tape(850, 392, 28);
  ops.push(...sticker("cat", [0, 0, 560, 560], pose(1), 14, [246, 244, 238], turn(6, 1360, 500), { id: "copy", uniforms: { cut: 0.5 } }));
  scrap(880, 700, 470, 200, 4, TONER, 21, [type("MASIH BINGUNG:", 34, 74, 50, [246, 244, 238], { ls: -1 }), type("rebase itu apa sih?", 34, 134, 40, [246, 244, 238], { font: "strong" })]);
  scrap(80, 896, 1180, 128, 0.8, RED, 31, [type("MINGGU INI: 4 MATERI, 2 KALI SALAH, NGGAK APA-APA", 34, 82, 44, [250, 246, 238], { ls: -1 })]);
  ops.push(shade("dots", { size: 7, ax: 0.4, ay: 0.5, lo: 0.5, hi: 3.2, ...ink(TONER) }));
  return ops;
};

// ================================================================ rave poster: the result card
const rave = (): Op[] => {
  const ACID: C = [199, 255, 13];
  const ops: Op[] = [shade("acid", { t: 3.1 })];
  ops.push(shade("dots", { size: 15, ax: 0, ay: 1, lo: 0.1, hi: 1.7, ...ink([12, 10, 30]) }));
  const word = (s: string, y: number, w: number, id: string) => { ops.push({ op: "layer", id, ops: [type(s, W / 2, y, fit(s, w), WHITE, { align: 0.5, sy: 1.5, lean: 0.12 })] } as Op, { op: "use", id, matrix: [1, 0, 0, 1, 10, 16], effect: { id: "flat", uniforms: ink([12, 10, 30]) } } as Op, { op: "use", id, effect: { id: "chrome", uniforms: { amp: 15 } } } as Op); };
  word("TEMBUS", 486, 1640, "w1");
  ops.push(...sticker("cat", [0, 0, 640, 640], pose(3), 15, ACID, turn(-6, 620, 400)));
  const star = (x: number, y: number, r: number, k: C) => { const q = r * 0.12; ops.push(fill(`M${x} ${y - r}C${x + q} ${y - q} ${x + q} ${y - q} ${x + r} ${y}C${x + q} ${y + q} ${x + q} ${y + q} ${x} ${y + r}C${x - q} ${y + q} ${x - q} ${y + q} ${x - r} ${y}C${x - q} ${y - q} ${x - q} ${y - q} ${x} ${y - r}Z`, k)); };
  star(300, 640, 120, WHITE); star(1660, 600, 150, ACID); star(1540, 780, 64, WHITE); star(450, 540, 46, BLACK);
  ops.push(group([fill(rect(-420, -92, 560, 184), BLACK), type("6/6", -386, 58, 180, ACID, { ls: -6 }), type("BENAR", -76, 58, 62, WHITE)], { matrix: turn(-5, 520, 850) }));
  ops.push(group([fill(rect(-300, -80, 660, 160), ACID), type("MATERI GIT 04", -268, -8, 60, BLACK, { ls: -1 }), type("Undo commit, lulus tanpa --hard", -266, 46, 33, BLACK, { font: "strong" })], { matrix: turn(4, 1460, 900) }));
  ops.push(fill(slab(-30, 1006, 520, 74), BLACK), ...brand(48, 1020, WHITE, 1));
  return ops;
};

// ================================================================ 1-bit dither: a reading page
const dither = (): Op[] => {
  const DARK: C = [16, 20, 44], LIT: C = [190, 246, 255];
  const two = (cell: number, bias: number): Effect => ({ id: "dither", uniforms: { cell, bias, ...ink(LIT), r2: DARK[0] / 255, g2: DARK[1] / 255, b2: DARK[2] / 255 } });
  const ops: Op[] = [fill(rect(0, 0, W, H), LIT)];
  ops.push(...picture("together", [900, 0, 1110, 740], { effect: two(4, -0.12), clip: rect(900, 0, 1020, 740) }));
  ops.push(fill(rect(0, 0, 900, H), LIT), fill(rect(896, 0, 8, H), DARK), fill(rect(900, 740, 1020, 340), DARK));
  ops.push(...brand(60, 48, DARK, 1, DARK, DARK));
  ops.push(type("Apa yang terjadi", 58, 268, 94, DARK, { ls: -4 }), type("waktu kamu undo?", 58, 368, 94, DARK, { ls: -4 }));
  ops.push(...lines(["Commit itu cuma catatan: siapa,", "kapan, dan isi file saat itu.", "", "Undo dengan --soft melepas catatannya.", "File kamu nggak disentuh sama sekali,", "jadi bisa langsung kamu commit lagi."], 62, 482, 41, DARK, { lead: 1.5 }));
  ops.push(fill(rect(62, 930, 500, 92), DARK), type("COBA SENDIRI", 96, 994, 54, LIT, { ls: -1 }), fill("M480 958h26l24 18l-24 18h-26l24 -18Z", LIT));
  for (let i = 0; i < 9; i++) ops.push(fill(rect(620 + i * 27, 964, 19, 24), DARK, i < 4 ? 1 : 0.22));
  ops.push(type("HEAD", 960, 812, 40, LIT));
  ["A", "B", "C", "D"].forEach((s, i) => { const x = 960 + i * 150, gone = i === 3; if (i) ops.push(line(`M${x - 48} 906h48`, LIT, 6, gone ? { dash: [6, 6] } : {})); ops.push(gone ? line(rect(x, 856, 102, 102), LIT, 6, { dash: [6, 6] }) : fill(rect(x, 856, 102, 102), LIT), type(s, x + 51, 934, 76, gone ? LIT : DARK, { align: 0.5 })); });
  ops.push(type("D dilepas, C jadi yang terakhir.", 962, 1020, 34, LIT, { font: "strong" }));
  return ops;
};

// ================================================================ station signage: the learning map
const station = (): Op[] => {
  const NAVY: C = [24, 28, 40], GIT: C = [255, 90, 60], WEB: C = [0, 158, 224], LINUX: C = [250, 190, 0], AI: C = [148, 82, 220];
  const ops: Op[] = [fill(rect(0, 0, W, H), [240, 242, 244])];
  const route = (d: string, k: C) => ops.push(line(d, k, 26, { join: "round", cap: "round" }));
  route("M110 620H620L760 480H1810", GIT);
  route("M110 870H760L1150 480", WEB); route("M1150 480L1540 870H1810", WEB);
  route("M330 1040V620", LINUX); route("M1650 1040V480", AI);
  const stop = (x: number, y: number, name: string, code: string, k: C, o: { done?: boolean; here?: boolean; above?: boolean; big?: boolean } = {}) => {
    const r = o.big ? 34 : 24;
    ops.push(fill(circle(x, y, r + 7), NAVY), fill(circle(x, y, r), o.done ? NAVY : WHITE));
    if (o.done) ops.push(line(`M${x - 10} ${y + 1}l7 8l14 -17`, WHITE, 6));
    if (o.here) ops.push(line(circle(x, y, 58), GIT, 10), fill(circle(x, y, 14), GIT));
    const ty = o.above ? y - (o.here ? 122 : 82) : y + 74;
    ops.push(type(name, x, ty, 34, NAVY, { font: "strong", align: 0.5 }), type(code, x, ty + 34, 25, k, { font: "mono", align: 0.5 }));
  };
  stop(170, 620, "Repo", "G01", GIT, { done: true }); stop(330, 620, "Commit", "G02 / L05", GIT, { done: true, above: true }); stop(520, 620, "Riwayat", "G03", GIT, { done: true });
  stop(850, 480, "Undo commit", "G04", GIT, { here: true, above: true, big: true }); stop(1150, 480, "Branch", "G05 / W07", GIT, { above: true, big: true });
  stop(1390, 480, "Merge", "G06", GIT, { above: true }); stop(1650, 480, "Kode dari AI", "G07 / A03", AI, { above: true, big: true });
  stop(200, 870, "HTML", "W01", WEB, { done: true }); stop(620, 870, "CSS", "W02", WEB); stop(1760, 870, "Online", "W09", WEB);
  // Hanging sign.
  ops.push(fill(rect(0, 0, W, 250), NAVY), fill(rect(0, 250, W, 26), GIT));
  ops.push(fill(circle(150, 125, 78), GIT), type("G", 150, 118, 76, WHITE, { align: 0.5 }), type("04", 150, 170, 52, WHITE, { align: 0.5 }));
  ops.push(type("Undo Commit", 268, 150, 124, WHITE, { ls: -3 }), type("Jalur Git, 12 stasiun", 274, 210, 38, [190, 198, 212], { font: "strong" }));
  ops.push(type("Berikutnya", 1330, 86, 34, [190, 198, 212], { font: "strong" }), type("Branch", 1328, 158, 74, WHITE, { ls: -1 }), type("Pindah ke jalur Web di sini", 1330, 210, 32, [190, 198, 212], { font: "strong" }));
  ops.push(fill("M1760 52h52l70 56l-70 56h-52l46 -38h-126v-36h126Z", LINUX));
  ops.push(...picture("cat", [866, 640, 420, 420], { src: pose(2) }), fill(slab(700, 960, 236, 66, 0), GIT), type("Kamu di sini", 720, 1005, 34, WHITE, { font: "strong" }));
  return ops;
};

// ================================================================ kinetic type: the words do the work
const kinetic = (): Op[] => {
  const RED: C = [255, 62, 32];
  const ops: Op[] = [fill(rect(0, 0, W, H), RED)];
  // Each row steps back: the word itself is the undo.
  let y = 0;
  for (let i = 0; i < 6; i++) {
    const h = [330, 230, 160, 110, 76, 52][i]!, size = fit("MUNDUR", 1920 - i * 268);
    ops.push(type("MUNDUR", -10, y + h, size, i === 0 ? BLACK : i % 2 ? WHITE : BLACK, { sy: h / (size * 0.7), ls: 0 }));
    y += h + 14;
  }
  ops.push(fill(rect(1130, 344, 790, 736), BLACK), type("SATU", 1168, 676, fit("SATU", 700), WHITE, { sy: 1.1 }), type("LANGKAH", 1168, 812, fit("LANGKAH", 700), RED));
  ops.push(...lines(["git reset --soft HEAD~1"], 1170, 900, 48, WHITE, { font: "mono" }), ...lines(["Commit-nya mundur, file-nya tetap."], 1170, 972, 38, WHITE));
  return ops;
};

// ================================================================ trading card: the reward
const card = (): Op[] => {
  const ops: Op[] = [fill(rect(0, 0, W, H), [18, 16, 40]), shade("dots", { size: 26, ax: 0.5, ay: 0.7, lo: 0.1, hi: 2, ...ink([38, 32, 92]) })];
  const face = (front: boolean, hue: C): Op[] => [
    fill(`M28 0H612L640 28V872L612 900H28L0 872V28Z`, [8, 8, 16]),
    group([shade("foil", { a: 1 }, [0, 0, 640, 900])], { clip: "M34 12H606L628 34V866L606 888H34L12 866V34Z" }),
    fill("M44 34H596L606 44V856L596 866H44L34 856V44Z", front ? [246, 247, 252] : hue),
    ...(front ? [
      type("UNDO COMMIT", 56, 100, 62, BLACK, { ls: -2 }), fill(circle(566, 80, 27), hue), type("4", 566, 95, 42, WHITE, { align: 0.5 }),
      fill(rect(54, 126, 532, 410), hue), group([shade("dots", { size: 19, ax: 0.2, ay: 2, lo: 0.2, hi: 1.7, ...ink([20, 16, 70]) }, [54, 126, 532, 410])], { clip: rect(54, 126, 532, 410) }),
      ...picture("cat", [118, 128, 420, 420], { src: pose(2), clip: rect(54, 126, 532, 410) }), line(rect(54, 126, 532, 410), BLACK, 6),
      fill(rect(54, 556, 532, 52), BLACK), type("KARTU GIT", 72, 595, 36, WHITE), type("DASAR", 570, 595, 36, CYAN, { align: 1 }),
      type("git reset --soft HEAD~1", 58, 662, 34, [70, 50, 220], { font: "mono" }),
      ...lines(["Tarik satu commit terakhir kembali", "ke tangan. File-nya tetap siap."], 58, 716, 31, BLACK, { lead: 1.35 }),
      line("M56 784H584", BLACK, 4), type("LEMAH:", 58, 836, 34, BLACK), type("commit yang udah di-push", 582, 834, 23, BLACK, { font: "strong", align: 1 }),
    ] : brand(150, 420, WHITE, 1)),
  ];
  const place = (deg: number, x: number, y: number, s: number, front: boolean, hue: C) => ops.push(group(face(front, hue), { matrix: turn(deg, x, y, s) }));
  place(15, 1490, 190, 0.8, false, [255, 62, 120]); place(8, 1300, 118, 0.88, false, [30, 160, 200]);
  place(-4, 860, 112, 0.98, true, [92, 78, 255]);
  ops.push(...brand(70, 56, WHITE, 1.1), type("KARTU", 64, 400, 210, WHITE, { ls: -8, lean: 0.24 }), type("BARU!", 64, 590, 210, CYAN, { ls: -8, lean: 0.24 }));
  ops.push(...lines(["Kamu dapat ini karena paham kapan", "pakai reset dan kapan pakai revert."], 74, 690, 37, [206, 206, 236]));
  ops.push(fill(slab(64, 830, 520, 96), CYAN), type("SIMPAN KE KOLEKSI", 108, 897, 48, BLACK, { lean: 0.24, ls: -1 }), type("7 dari 40 kartu", 76, 992, 32, [206, 206, 236], { font: "strong" }));
  return ops;
};

// ================================================================ risograph: a poster to share
const riso = (): Op[] => {
  const PAPER: C = [244, 238, 222], ROSE: C = [255, 84, 112], BLUE: C = [22, 72, 190];
  const ops: Op[] = [fill(rect(0, 0, W, H), PAPER)];
  const press = (inner: Op[], dx = 0, dy = 0) => ops.push(group(inner, { blend: "multiply", matrix: [1, 0, 0, 1, dx, dy] }));
  const sun: Op[] = Array.from({ length: 13 }, (_, i) => group([fill(circle(1330, 470, 430), ROSE)], { clip: rect(860, 40 + i * 68, 960, 68 - i * 3.6) }));
  press(sun);
  ops.push(...picture("together", [840, 400, 1200, 800], { effect: { id: "print", uniforms: { size: 9, ang: 0.5, gain: 1.15, ...ink(BLUE) } }, clip: poly([[850, 640], [1920, 520], [1920, 1080], [850, 1080]]), blend: "multiply" }));
  ops.push(...sticker("cat", [980, 300, 680, 680], pose(0), 10, PAPER, [1, 0, 0, 1, 0, 0], { id: "print", uniforms: { size: 7, ang: 0.3, gain: 1.1, ...ink(BLUE) } }));
  ops.push(...picture("cat", [988, 308, 680, 680], { src: pose(0), effect: { id: "print", uniforms: { size: 11, ang: 1.1, gain: 0.55, ...ink(ROSE) } } }));
  const title: [string, number, number][] = [["BELAJAR", 300, 740], ["DARI", 520, 440], ["KAMAR", 740, 740]];
  press(title.map(([s, y, w]) => type(s, 70, y, fit(s, w), ROSE)), 11, 9);
  press(title.map(([s, y, w]) => type(s, 70, y, fit(s, w), BLUE)));
  press([fill(rect(74, 810, 560, 12), BLUE), ...lines(["Gratis, non-profit, dan", "nggak perlu keluar rumah."], 74, 886, 42, BLUE)]);
  press([type("RANDOM PARA NOLEP", 74, 1020, 40, ROSE, { lean: 0.24 })]);
  ops.push(shade("paper", { r: 1, g: 1, b: 1, k: 0.7 }, [0, 0, W, H], "multiply"));
  return ops;
};

const all: Frame[] = Object.entries({ brutalism: brutal, manga, "hud-mecha": hud, "zine-fotokopi": zine, "poster-rave": rave, "1-bit-dither": dither, "rambu-stasiun": station, "tipografi-bergerak": kinetic, "kartu-koleksi": card, risograph: riso })
  .map(([name, build], i) => ({ name: `${String(i + 1).padStart(2, "0")}-${name}`, build }));
const only = process.argv.slice(2).filter((arg) => !arg.startsWith("--"));
render(only.length ? all.filter((frame) => only.some((name) => frame.name.includes(name))) : all, resolve(import.meta.dir, "styles"));
console.log("done");
