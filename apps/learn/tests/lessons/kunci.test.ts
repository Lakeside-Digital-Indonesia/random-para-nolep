/** Every web lesson has an answer key that the play-through, the board test and the cascade check can all read, and the app never sees one. */
import { expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
const { faults, keyOf, hasKey, walks } = require("./main.cjs");
const { readRegistry } = require("./common.cjs");

const src = path.resolve(import.meta.dir, "../../src"), web = readRegistry().web as { id: string; scenes: string[]; sceneCount: number }[];

test("every web lesson has a key with a right and a wrong answer for each part", () => {
  expect(web.filter((one) => !hasKey(one.id)).map((one) => `${one.id}: no tests/lessons/kunci/${one.id}.cjs`)).toEqual([]);
  expect(web.flatMap((one) => faults(one.id, keyOf(one.id), one.sceneCount))).toEqual([]);
  // A key that no lesson asks for is a lesson that was renamed or taken away, and its answers are played nowhere.
  const keys = fs.readdirSync(path.join(import.meta.dir, "kunci")).map((name) => name.replace(/\.cjs$/, ""));
  expect(keys.filter((id) => !web.some((one) => one.id === id))).toEqual([]);
});

test("a key that leaves something out says which lesson and which part", () => {
  const move = () => {};
  expect(faults("baru", { resume: 1, parts: [{ id: "a" }, { id: "b", right: move }, { id: "c", right: move, wrong: false }, { play: move }] }, 5)).toEqual([
    "baru: the key has 4 parts, the lesson has 5",
    "baru part 1 (a): has no right answer (right), and is no theory (cards), recall, typed file or part with steps of its own (play)",
    "baru part 2 (b): has no wrong answer (wrong). If there is none to give, write wrong: false and why",
    "baru part 3 (c): wrong: false needs a why",
    "baru part 4: has no id",
    "baru part 4: has steps of its own (play), so the board test needs its way through it: add board",
  ]);
});

test("a mistyped field, a resume out of range and a typed part without a nearly right text are refused", () => {
  const move = () => {}, part = { id: "a", wrong: move, right: move };
  expect(faults("baru", { resume: 1, parts: [{ ...part, hnt: true }, part] }, 2)).toEqual(['baru part 1 (a): has a field "hnt" that is not known']);
  expect(faults("baru", { resum: 1, parts: [part, part] }, 2)).toEqual(['baru: the key has a field "resum" that is not known', "baru: resume has to be a part from 1 to 1, counted from 0"]);
  expect(faults("baru", { resume: 2, parts: [part, part] }, 2)).toEqual(["baru: resume has to be a part from 1 to 1, counted from 0"]);
  expect(faults("baru", { resume: 0, parts: [part] }, 1)).toEqual(["baru: resume has to be a part from 1 to 0, counted from 0, and a lesson of one part has none"]);
  expect(faults("baru", { parts: [{ id: "a", typed: { file: "a.html", right: "x", almost: "x" } }] }, 1)).toEqual(["baru part 1 (a): typed needs a file, the right text and another text that is nearly right"]);
  expect(faults("baru", { parts: [{ id: "a", typed: { file: "a.html", right: "x", almost: "y" } }] }, 1)).toEqual([]);
});

test("every lesson has a place on the skill tree", () => {
  // Without one the tree only logs an error in the dev server, and the lesson cannot be reached from the map.
  const tree = fs.readFileSync(path.join(src, "lib/tree.ts"), "utf8"), placed = new Set([...tree.matchAll(/skills: \[([^\]]*)\]/g)].flatMap((match) => [...match[1]!.matchAll(/(?:^|,)\s*"([\w-]+)"/g)].map((one) => one[1])));
  expect((readRegistry().all as { id: string }[]).map((one) => one.id).filter((id) => !placed.has(id))).toEqual([]);
});

test("the parts of a key carry the names the lesson gives them, in the lesson's order", () => {
  // Read from the source where it says so itself. The play-through checks the rest against what the lesson writes down.
  const files = fs.readdirSync(path.join(src, "lessons")).filter((name) => /\.tsx$/.test(name)).map((name) => fs.readFileSync(path.join(src, "lessons", name), "utf8"));
  const nameOf = (scene: string) => {
    for (const text of files) {
      const at = text.search(new RegExp(`(?:function|const) ${scene}\\b`));
      if (at < 0) continue;
      const rest = text.slice(at + 10), end = rest.search(/\n(?:export )?(?:function |const [A-Z])/), body = text.slice(at, at + 10 + (end < 0 ? rest.length : end));
      return body.match(/\bid="([\w-]+)"/)?.[1] ?? null;
    }
    return null;
  };
  let read = 0;
  for (const lesson of web) keyOf(lesson.id).parts.forEach((part: { id: string }, at: number) => {
    const named = nameOf(lesson.scenes[at]!);
    if (named) { read++; expect(`${lesson.id} part ${at + 1}: ${part.id}`).toBe(`${lesson.id} part ${at + 1}: ${named}`); }
  });
  // Fewer would mean the source is written another way now, and this test no longer looks at anything.
  expect(read).toBeGreaterThanOrEqual(20);
});

test("every part has states for the board to look at", () => {
  const all = walks() as Record<string, Record<string, [string, unknown][]>>;
  for (const lesson of web) for (let part = 1; part <= lesson.sceneCount; part++) expect([lesson.id, part, (all[lesson.id]?.[part]?.length ?? 0) > 0]).toEqual([lesson.id, part, true]);
});

test("the app loads nothing from the tests, so no answer key reaches a learner", () => {
  const walk = (dir: string): string[] => fs.readdirSync(dir, { withFileTypes: true }).flatMap((one) => (one.isDirectory() ? walk(path.join(dir, one.name)) : [path.join(dir, one.name)]));
  const app = walk(src).filter((file) => /\.(ts|tsx)$/.test(file) && !/\.test\.ts$/.test(file));
  expect(app.length).toBeGreaterThan(40);
  expect(app.filter((file) => /(?:from\s*|import\s*\(?\s*|require\(\s*)["'][^"']*\btests\//.test(fs.readFileSync(file, "utf8"))).map((file) => path.relative(src, file))).toEqual([]);
});
