/** The learning map as a skill tree: skills not reached yet are still glitched. */
import { resolve } from "node:path";
import { requireHeavyLock } from "../../../video-factory/scripts/heavy-lock.ts";
import { BLACK, brand, type C, circle, CYAN, fill, group, H, icon, line, lines, type Op, picture, PINK, poly, pose, rect, render, shade, slab, sticker, turn, type, W, WHITE } from "./kit.ts";

await requireHeavyLock();
const VIOLET: C = [150, 110, 255], DIM: C = [120, 122, 178], DEEP: C = [12, 9, 46];
type State = "done" | "now" | "next" | "far";
type Node = { x: number; y: number; name: string; mark: string; state: State; r?: number; side?: -1 | 1 };
const nodes: Record<string, Node> = {
  repo: { x: 640, y: 962, name: "Repo", mark: "init", state: "done", side: 1 },
  commit: { x: 640, y: 808, name: "Commit", mark: "add", state: "done", side: 1 },
  undo: { x: 400, y: 648, name: "Undo commit", mark: "~1", state: "now", r: 76 },
  branch: { x: 640, y: 616, name: "Branch", mark: "Y", state: "next" },
  push: { x: 880, y: 648, name: "Push", mark: "up", state: "next" },
  revert: { x: 170, y: 452, name: "Revert", mark: "-1", state: "far" },
  reflog: { x: 400, y: 396, name: "Reflog", mark: "log", state: "far" },
  merge: { x: 640, y: 408, name: "Merge", mark: "&", state: "far" },
  review: { x: 880, y: 436, name: "Pull request", mark: "PR", state: "far" },
  ai: { x: 1130, y: 480, name: "Cek kode AI", mark: "AI", state: "far" },
  clash: { x: 500, y: 206, name: "Konflik", mark: "x", state: "far" },
  boss: { x: 780, y: 214, name: "Proyek bareng", mark: "!", state: "far", r: 80 },
};
const links: [string, string][] = [["repo", "commit"], ["commit", "undo"], ["commit", "branch"], ["commit", "push"], ["undo", "revert"], ["undo", "reflog"], ["branch", "merge"], ["push", "review"], ["push", "ai"], ["merge", "clash"], ["merge", "boss"], ["review", "boss"]];
const hex = (x: number, y: number, r: number) => poly(Array.from({ length: 6 }, (_, i): [number, number] => [x + r * Math.sin((i * Math.PI) / 3), y - r * Math.cos((i * Math.PI) / 3)]));
/** Straight up, one diagonal, straight up again: like a trace on a board. */
const trace = (a: Node, b: Node) => {
  const dx = b.x - a.x, run = Math.min(Math.abs(dx), Math.abs(a.y - b.y) - 20), mid = a.y - (Math.abs(a.y - b.y) - run) / 2;
  return Math.abs(dx) > run ? `M${a.x} ${a.y}L${a.x + Math.sign(dx) * 34} ${a.y - 34}H${b.x - Math.sign(dx) * (Math.abs(a.y - b.y) - 34)}L${b.x} ${b.y}` : `M${a.x} ${a.y}V${mid}L${b.x} ${mid - run}V${b.y}`;
};
const body = (n: Node): Op[] => {
  const r = n.r ?? 54;
  const [back, edge, ink]: [C, C, C] = { done: [CYAN, CYAN, BLACK], now: [WHITE, PINK, BLACK], next: [BLACK, WHITE, WHITE], far: [[62, 50, 214], [196, 186, 255], WHITE] }[n.state] as [C, C, C];
  return [fill(hex(n.x, n.y, r + 9), n.state === "far" ? DEEP : BLACK), fill(hex(n.x, n.y, r), back), line(hex(n.x, n.y, r), edge, n.state === "now" ? 10 : 6), type(n.mark, n.x, n.y + r * 0.26, r * 0.74, ink, { align: 0.5, ls: -1 })];
};

const build = (): Op[] => {
  const all = Object.values(nodes), far = all.filter((n) => n.state === "far"), near = all.filter((n) => n.state !== "far");
  const world: Op[] = [
    ...picture("city", [-60, -300, 2060, 1160], { effect: { id: "night", uniforms: { mixin: 0 } } }),
    fill(rect(0, 0, W, H), DEEP, 0.64),
    ...links.filter(([, b]) => nodes[b]!.state === "far").map(([a, b]) => line(trace(nodes[a]!, nodes[b]!), [170, 156, 255], 9)),
    ...far.flatMap(body),
  ];
  const ops: Op[] = [{ op: "layer", id: "world", ops: world }, { op: "use", id: "world", effect: { id: "glitch", uniforms: { k: 0.4, bits: 0.3, keep: -900 } } } as Op];
  // The part already earned is whole again, and lit.
  const reach = links.filter(([, b]) => nodes[b]!.state !== "far");
  for (const [a, b] of reach) {
    const lit = nodes[b]!.state !== "next", d = trace(nodes[a]!, nodes[b]!);
    ops.push(line(d, BLACK, 24, { join: "round" }), line(d, lit ? CYAN : WHITE, lit ? 12 : 6, { join: "round", ...(lit ? {} : { dash: [16, 11] }) }));
  }
  const now = nodes.undo!;
  ops.push(line(hex(now.x, now.y, 104), PINK, 5, { dash: [30, 16] }));
  ops.push(...near.flatMap(body));
  for (const n of near.filter((n) => n.state === "done")) ops.push(fill(circle(n.x + 44, n.y - 40, 19), BLACK), line(`M${n.x + 35} ${n.y - 40}l7 7l12 -15`, CYAN, 6));
  // Names sit on their own dark chip, even where the art is broken.
  for (const n of all) {
    const r = n.r ?? 54, size = n.state === "now" ? 34 : 27, w = n.name.length * size * 0.56 + 30;
    const [x, y] = n.side ? [n.x + n.side * (r + 24) + w / 2, n.y + 10] : [n.x, n.y + r + (n.state === "now" ? 66 : 44)];
    ops.push(fill(slab(x - w / 2 - 5, y - size, w, size * 1.42), BLACK, n.state === "far" ? 0.82 : 1), type(n.name, x, y, size, n.state === "far" ? [196, 190, 255] : n.state === "now" ? PINK : WHITE, { font: "strong", align: 0.5 }));
  }
  // Header
  ops.push(fill(rect(0, 0, W, 96), BLACK), fill(rect(0, 96, W, 6), CYAN), ...brand(48, 24, WHITE, 1.1));
  ops.push(type("SKILL TREE", 640, 70, 58, WHITE, { lean: 0.24, ls: -2 }), type("GIT", 960, 70, 58, CYAN, { lean: 0.24, ls: -2 }), type("2 dari 12 kebuka", 1080, 66, 28, WHITE, { font: "strong" }));

  // Selected skill
  const x = 1340;
  ops.push(...sticker("cat", [0, 0, 400, 400], pose(0), 10, WHITE, turn(4, 1480, 104)));
  ops.push(fill(`M${x} 452H1880L${W} 492V${H}H${x + 40}L${x} ${H - 40}Z`, BLACK), fill(rect(x, 452, 14, H - 492), PINK));
  ops.push(type("UNDO COMMIT", x + 48, 540, 68, WHITE, { ls: -3 }));
  ops.push(...lines(["Tarik balik commit terakhir", "tanpa kehilangan file."], x + 50, 594, 33, WHITE, { lead: 1.4 }));
  ops.push(line(`M${x + 50} 672H1870`, [64, 62, 84], 3));
  ops.push(type("Isinya", x + 50, 720, 26, DIM, { font: "strong" }), type("1 cerita, 4 soal, 1 simulasi", x + 210, 720, 28, WHITE, { font: "strong" }));
  ops.push(type("Membuka", x + 50, 768, 26, DIM, { font: "strong" }), type("Revert, Reflog", x + 210, 768, 28, WHITE, { font: "strong" }));
  ops.push(type("Butuh", x + 50, 816, 26, DIM, { font: "strong" }), type("Commit", x + 210, 816, 28, CYAN, { font: "strong" }), line(`M${x + 326} 806l8 8l15 -18`, CYAN, 6));
  ops.push(fill(slab(x + 46, 858, 480, 104), PINK), type("MULAI", x + 100, 934, 74, BLACK, { lean: 0.24, ls: -2 }));
  for (let k = 0; k < 3; k++) ops.push(fill(`M${x + 366 + k * 42} 884h24l30 26l-30 26h-24l30 -26Z`, BLACK));
  ops.push(type("Skill lain tetap boleh kamu buka duluan.", x + 50, 1016, 25, [196, 196, 214], { font: "strong" }));
  return ops;
};
render([{ name: "12-skill-tree", build }], resolve(import.meta.dir, "styles"));
console.log("done");
