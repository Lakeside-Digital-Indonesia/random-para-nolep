/** What the notes may conclude from the journal. The entries are made up; no learner wrote them. */
import { beforeAll, expect, test } from "bun:test";
import type { Entry } from "./lib/journal";

let groupsOf: typeof import("./mistakes").groupsOf;
beforeAll(async () => {
  const none = () => {};
  Object.assign(globalThis, { location: { origin: "http://tes" }, addEventListener: none, document: { addEventListener: none, visibilityState: "hidden", documentElement: { dataset: {} } } });
  ({ groupsOf } = await import("./mistakes"));
});
let n = 0;
/** One entry a minute, in the order they are written. */
const entry = (lesson: string, kind: Entry["kind"], more: Partial<Entry> = {}): Entry => ({ id: `n${n++}`, v: 1, at: new Date(Date.UTC(2026, 11, 20) + n * 60_000).toISOString(), lesson, scene: "coba", kind, ...more });
const ram = (more: Partial<Entry> = {}) => entry("memori", "guess", { ok: false, thought: "RAM akan sisa 4 kotak.", truth: "Hanya ada 3.", ...more });
const only = (all: Entry[]) => groupsOf(all)[0]!.guesses[0]!;

test("once, twice, and cleared by a later whole round", () => {
  const first = ram(), second = ram(), end = () => entry("memori", "solved");
  expect(only([first])).toMatchObject({ times: 1, trace: { part: "Coba sendiri", last: first.at, since: { state: "open" } } });
  expect(only([first, second])).toMatchObject({ times: 2, trace: { last: second.at } });
  // The end of the round with the mistake in it proves nothing about the mistake, and a right guess does not name its question.
  const same = [first, entry("memori", "guess", { ok: true }), end()];
  expect(only(same).trace!.since).toEqual({ state: "done" });
  const last = end();
  expect(only([...same, last]).trace!.since).toEqual({ state: "clean", at: last.at });
  expect(only([...same, entry("memori", "hint"), end()]).trace!.since).toEqual({ state: "done" });
  expect(only([...same, ram({ thought: "Yang lain" }), end()]).trace!.since.state).toBe("done");
  // Another part, or another lesson, says nothing about this one.
  expect(only([first, entry("memori", "solved", { scene: "kejadian" }), entry("simpan", "solved"), entry("memori", "passed", { scene: "akhir" })]).trace!.since.state).toBe("open");
});
test("RAM and storage stay apart by lesson, also when the words are the same", () => {
  const words = { ok: false, thought: "Foto hilang.", truth: "Foto tetap ada." };
  const groups = groupsOf([entry("simpan", "guess", words), entry("memori", "guess", words), entry("memori", "guess", { ...words, scene: "kejadian" }), entry("memori", "guess", { ...words, thought: "Foto asli hilang." })]);
  expect(groups.map(({ id, nol, guesses }) => [id, nol?.code, guesses.length])).toEqual([["memori", "NOL-05", 3], ["simpan", "NOL-04", 1]]);
  expect(groups[0]!.guesses.every((one) => one.times === 1)).toBe(true);
});
test("what needs another look comes first, what was cleared last", () => {
  const twice = { thought: "Dua kali" };
  const all = [ram({ scene: "kejadian", thought: "Beres" }), entry("memori", "solved", { scene: "kejadian" }), entry("memori", "solved", { scene: "kejadian" }), ram(twice), ram(twice), ram({ thought: "Sekali" })];
  expect(groupsOf(all)[0]!.guesses.map((one) => one.thought)).toEqual(["Dua kali", "Sekali", "Beres"]);
});
test("a double tap and an entry that came in twice count once", () => {
  const first = ram(), tap = ram({ at: new Date(Date.parse(first.at) + 300).toISOString() });
  expect(only([first, first, tap]).times).toBe(1);
});
test("little or broken data shows what there is and claims no more", () => {
  const bad = [ram({ thought: "" }), ram({ thought: undefined }), ram({ thought: { a: 1 } as never }), entry("memori", "guess", { ok: true })];
  expect(groupsOf([])).toEqual([]);
  expect(groupsOf(bad)).toEqual([]);
  expect(only([ram({ truth: undefined })]).truth).toBe("");
  expect(only([ram({ scene: "adegan-lama" }), entry("memori", "solved")]).trace!.part).toBeUndefined();
});
test("other lessons keep one row for the same words", () => {
  const words = { ok: false, thought: "Judul besar", truth: "Judul kecil" };
  const [web, old] = groupsOf([entry("materi-lama", "guess", words), entry("isi", "guess", words), entry("isi", "guess", { ...words, scene: "lain" })]);
  expect(web).toEqual({ id: "isi", name: "Rebut halamannya", nol: undefined, guesses: [{ thought: "Judul besar", truth: "Judul kecil", times: 2 }] });
  expect(old!.name).toBe("Materi lama");
});
