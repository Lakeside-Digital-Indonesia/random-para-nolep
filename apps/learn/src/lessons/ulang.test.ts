/** Which case a review brings, and that no case can be passed by pressing the same button twice. */
import { beforeAll, expect, test } from "bun:test";
import type { Entry } from "../lib/journal";
import { places } from "./soal";

let bank: typeof import("./ulang"), book: typeof import("./index");
beforeAll(async () => {
  const none = () => {};
  Object.assign(globalThis, { location: { origin: "http://tes" }, addEventListener: none, document: { addEventListener: none, visibilityState: "hidden", documentElement: { dataset: {} } } });
  [bank, book] = await Promise.all([import("./ulang"), import("./index")]);
});
let n = 0;
const at = (day: number) => new Date(2026, 2, day, 10, 0, n++).toISOString();
const pass = (day: number, ok?: boolean): Entry => ({ id: `${n}`, v: 1, at: at(day), lesson: "memori", scene: "akhir", kind: "passed", value: 20260300 + day, ...(ok !== undefined && { ok }) });
const guess = (day: number, ok: boolean, scene = "ulang"): Entry => ({ id: `${n}`, v: 1, at: at(day), lesson: "memori", scene, kind: "guess", ok });

test("the first case until a day succeeds, then the second", () => {
  expect(bank.turnOf([pass(2)], "memori")).toEqual({ which: 0, turn: 0 });
  expect(bank.turnOf([pass(2), guess(3, true), pass(3, true)], "memori")).toEqual({ which: 1, turn: 0 });
});
test("a miss moves on, also when the round was left, and so does a day with help", () => {
  // Mistakes in the lesson itself have nothing to do with it.
  expect(bank.turnOf([guess(2, false, "coba"), pass(2)], "memori").turn).toBe(0);
  expect(bank.turnOf([pass(2), guess(3, false)], "memori").turn).toBe(1);
  expect(bank.turnOf([pass(2), pass(3, false)], "memori").turn).toBe(1);
  expect(bank.turnOf([pass(2), guess(3, false), pass(3, false), pass(4, true)], "memori")).toEqual({ which: 1, turn: 0 });
});
test("every NOL and KOM lesson has two cases, and neighbouring states have different answers", async () => {
  const files = await Promise.all(book.lessons.filter(book.isComputer).map(async (one) => ({ id: one.id, size: book.sizeOf(one), ...await one.load!() })));
  // The progress is counted before the file is there, so the list has to know how many scenes it holds.
  expect(files.map(({ id, scenes }) => [id, scenes.length])).toEqual(files.map(({ id, size }) => [id, size]));
  for (const { id, cases } of files) for (const [i, { variants }] of cases.entries()) {
    const answers = variants.map(({ choices }) => choices.filter((one) => !one.miss).map((one) => one.label));
    // Pressing the same place again may not get anyone through, neither for the answer nor for the reason.
    for (const list of ["choices", "reasons"] as const) expect([id, i, list, new Set(variants.map((one) => places(one[list]))).size > 1]).toEqual([id, i, list, true]);
    for (const [turn, { choices, reasons }] of variants.entries()) {
      expect([id, i, turn, choices.length, reasons.filter((one) => !one.miss).length]).toEqual([id, i, turn, 3, 1]);
      expect([id, i, turn, answers[turn]!.length > 0 && answers[turn]!.length < 3]).toEqual([id, i, turn, true]);
      expect([id, i, turn, answers[turn]]).not.toEqual([id, i, turn, answers[(turn + 1) % variants.length]]);
    }
  }
});
