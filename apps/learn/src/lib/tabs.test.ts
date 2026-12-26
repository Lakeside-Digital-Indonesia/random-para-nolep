/** Two tabs of one browser: two copies of each module over the same storage. The account's side is in tests/dua-tab.cjs. */
import { afterAll, beforeEach, expect, test } from "bun:test";
import type { Entry } from "./journal";

const store = new Map<string, string>();
let full = false, shut = false, n = 0;
const before = (globalThis as { localStorage?: unknown }).localStorage;
Object.assign(globalThis, { localStorage: { getItem: (key: string) => { if (shut) throw new Error("shut"); return store.get(key) ?? null; }, setItem: (key: string, value: string) => { if (full) throw new Error("full"); store.set(key, value); } } });
afterAll(() => { Object.assign(globalThis, { localStorage: before }); });
beforeEach(() => { store.clear(); full = shut = false; });

const tab = async () => {
  const which = `?tab=${n++}`;
  const [events, { place }] = await Promise.all([import(`./journal${which}`) as Promise<typeof import("./journal")>, import(`./place${which}`) as Promise<typeof import("./place")>]);
  return { ...events, place };
};
const play = (lesson: string) => ({ lesson, scene: "akhir", kind: "passed" as const });
const entry = (id: string, lesson = id): Entry => ({ id, v: 1, at: new Date().toISOString(), ...play(lesson) });
const lessons = (all: Entry[]) => all.map((one) => one.lesson).sort();
const saved = () => lessons(JSON.parse(store.get("rpn.learn.journal.v1") ?? "[]"));

test("what each tab adds stays, whichever writes last", async () => {
  const one = await tab(), two = await tab();
  one.journal.add(play("isi"));
  two.journal.add(play("jarak"));
  one.journal.merge([entry("layar")]);
  two.journal.import(JSON.stringify({ entries: [entry("alamat")] }));
  expect(saved()).toEqual(["alamat", "isi", "jarak", "layar"]);
  one.journal.refresh();
  expect(lessons(one.journal.all())).toEqual(saved());
});
test("what one tab took away does not come back from another", async () => {
  const one = await tab();
  one.journal.add(play("isi"));
  one.place.keep("isi", 2);
  const two = await tab();
  two.journal.drop(new Set(two.journal.all().map((each) => each.id)));
  two.place.forget();
  one.journal.add(play("jarak"));
  one.place.keep("jarak", 1);
  expect(saved()).toEqual(["jarak"]);
  expect(two.place.raw().length).toBe(0);
  two.place.refresh();
  expect(two.place.raw().map((each) => each.lesson)).toEqual(["jarak"]);
});
test("the newest bookmark wins over an older one in another tab", async () => {
  const one = await tab();
  one.place.keep("isi", 1);
  const two = await tab();
  two.place.keep("isi", 3);
  one.place.keep("jarak", 1);
  expect(one.place.of("isi")).toBe(3);
  two.place.clear("isi");
  one.place.adopt([{ lesson: "isi", at: 2, changed: new Date(0).toISOString() }]);
  expect(one.place.of("isi")).toBe(0);
});
test("another tab's play wakes the page but is no news, an accepted project is", async () => {
  const one = await tab(), two = await tab();
  let woken = 0;
  one.journal.subscribe(() => woken++);
  two.journal.add(play("isi"));
  two.journal.merge([entry("p", "proyek-frontend")]);
  one.journal.refresh();
  one.journal.refresh();
  expect(woken).toBe(1);
  expect(lessons(one.journal.all())).toEqual(["isi", "proyek-frontend"]);
  expect(lessons(one.journal.seen())).toEqual(["isi"]);
  one.journal.add(play("jarak"));
  expect(lessons(one.journal.seen())).toEqual(["isi"]);
});
test("a browser that stops saving keeps this tab's progress until it closes", async () => {
  const one = await tab();
  one.journal.add(play("isi"));
  full = true;
  one.journal.add(play("jarak"));
  one.journal.refresh();
  expect(one.journal.isKept()).toBe(false);
  expect(lessons(one.journal.all())).toEqual(["isi", "jarak"]);
  full = false;
  one.journal.add(play("layar"));
  expect(saved()).toEqual(["isi", "jarak", "layar"]);
});
test("storage that cannot be read is not taken for empty", async () => {
  const one = await tab();
  one.journal.add(play("isi"));
  one.place.keep("isi", 2);
  shut = full = true;
  one.journal.add(play("jarak"));
  expect(lessons(one.journal.all())).toEqual(["isi", "jarak"]);
  expect(one.place.of("isi")).toBe(2);
  const two = await tab();
  shut = full = false;
  store.set("rpn.learn.journal.v1", "{broken");
  two.journal.add(play("layar"));
  expect(saved()).toEqual(["layar"]);
});
test("what could not be saved goes when the browser became someone else's", async () => {
  const one = await tab(), two = await tab();
  one.journal.add(play("isi"));
  full = true;
  one.journal.add(play("jarak"));
  full = false;
  two.journal.refresh();
  two.journal.drop(new Set(two.journal.all().map((each) => each.id)));
  two.journal.add(play("layar"));
  one.journal.refresh(true);
  expect(lessons(one.journal.all())).toEqual(["layar"]);
});

test("a review counts only on completion, with evidence from the current tab", async () => {
  const { journal, startLesson, statusOf } = await tab();
  const first = { ...entry("first","isi"), at: new Date(Date.now()-9*86400000).toISOString() };
  journal.merge([first]);
  const run = (at = 0) => {
    const session = startLesson("isi", at);
    const leave = session.listen();
    return { leave, finish() { session.finish(); leave(); } };
  };
  const partial = run();
  journal.add({ lesson: "isi", scene: "a", kind: "guess", ok: false });
  partial.leave();
  run(1).finish();
  run().finish();
  expect(statusOf(journal.all(),"isi").reviews).toBe(0);
  const complete = run();
  journal.merge([{ ...entry("other","isi"), kind: "hint" }]);
  journal.add({ lesson: "isi", scene: "a", kind: "guess", ok: true });
  complete.finish();
  expect(statusOf(journal.all(),"isi").reviews).toBe(1);
  const saved = journal.export();
  store.clear();
  const copy = await tab();
  copy.journal.import(saved);
  expect(copy.journal.import(saved)).toBe(0);
  expect(statusOf(copy.journal.all(),"isi").reviews).toBe(1);
});

test("a hint or a miss makes the whole completed run assisted, even after a correct retry", async () => {
  for (const kind of ["guess", "hint"] as const) {
    const { journal, startLesson, statusOf } = await tab();
    journal.merge([{ ...entry(kind), at: new Date(Date.now()-9*86400000).toISOString() }]);
    const session = startLesson(kind, 0);
    const leave = session.listen();
    journal.add({ lesson: kind, scene: "a", kind, ok: false });
    journal.add({ lesson: kind, scene: "a", kind: "guess", ok: true });
    session.finish();
    leave();
    const status = statusOf(journal.all(), kind);
    expect(status.reviews).toBe(0);
    expect(status.due!.getTime()).toBeGreaterThan(Date.now());
  }
});
