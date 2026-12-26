/** What every screen of the computer lessons tells the learner. The bold line is the one thing to do, and nothing else. */
import { beforeAll, expect, test } from "bun:test";
import type { Experiment } from "./Experiment";
import { plainOf } from "../lib/istilah";

/** Half of the screens stay under 115. Above this the box pushes the picture away on a small phone. */
const LONGEST = 175;
type Screen = { where: string; ask: string; more?: string; task?: string; buttons: number };
const screens = new Map<string, Screen>();
/** Follows every button until nothing new turns up. A text with other numbers in it is another screen, so there is a limit. */
function walk(where: string, start: () => Experiment) {
  const seen = new Set<string>(), queue = [start()];
  for (let step; (step = queue.pop()) && seen.size < 4000;) {
    const { ask, more, task } = step, moves = "moves" in step ? step.moves : [], key = [ask, more, task, step.display.label, ...moves.map((one) => one.label)].join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    screens.set([where, ask, more, task].join("|"), { where, ask, more, task, buttons: moves.length });
    queue.push(...moves.map((one) => one.next()));
  }
}
beforeAll(async () => {
  const none = () => {};
  Object.assign(globalThis, { location: { origin: "http://tes" }, addEventListener: none, document: { addEventListener: none, visibilityState: "hidden", documentElement: { dataset: {} } } });
  const [{ lessons }, { play }] = await Promise.all([import("./index"), import("./kasus-ulang")]);
  for (const lesson of lessons) if (lesson.load) {
    const { scenes, cases } = await lesson.load();
    for (const scene of scenes) if ("tasks" in scene) (scene.tasks as (() => Experiment)[]).forEach((task, i) => walk(`${lesson.id} ${i + 1}`, task));
    cases.forEach((one, i) => walk(`${lesson.id} ulang ${i + 1}`, () => play(one, 0)));
  }
});
const bad = (wrong: (one: Screen) => unknown) => [...screens.values()].filter(wrong).map(({ where, ask, more, task }) => [where, ask, more, task].join(" | "));

test("the walk reaches the screens", () => { expect(screens.size).toBeGreaterThan(900); });
test("the bold line is one sentence", () => {
  expect(bad(({ task }) => task && /[.?!]["”]?\s/.test(task.replace(/\d\.\d/g, "")))).toEqual([]);
});
test("a choice says what is asked", () => { expect(bad(({ task, buttons }) => buttons > 2 && !task)).toEqual([]); });
test("no instruction is a wall of text", () => {
  expect(bad(({ ask, more = "", task = "" }) => plainOf([ask, more, task].join(" ")).length > LONGEST)).toEqual([]);
});
