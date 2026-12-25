import { type Lesson, lessons } from "../lessons";
import { ASKED, examId, exams } from "../lessons/kasus-ujian";
import { projectId, tasks } from "../lessons/proyek";
import { type Entry, statusOf } from "./journal";
import { place } from "./place";
import { waiting } from "./waiting";

/** The rules and their diagram are in docs/skill-tree.md. */
export type SkillState = "none" | "locked" | "open" | "now" | "done" | "again" | "firm";
/** The one thing worth doing next. */
export type Next = { kind: "lesson"; lesson: Lesson; id: string } | { kind: "exam"; part: string; id: string } | { kind: "project"; trunk: string; id: string };

const isPassed = (all: Entry[], id: string) => all.some((entry) => entry.lesson === id && entry.kind === "passed");
export const passedIn = (all: Entry[]) => new Set(lessons.filter((lesson) => isPassed(all, lesson.id)).map((lesson) => lesson.id));
export const examsIn = (all: Entry[]) => new Set(all.filter((entry) => entry.kind === "passed" && entry.lesson.startsWith(examId(""))).map((entry) => entry.lesson.slice(examId("").length)));
/** Written by the server when an admin accepts a project. */
export const isAccepted = (all: Entry[], trunk: string) => isPassed(all, projectId(trunk));
/** Every exam behind it is passed and it is not accepted yet. */
export const mayHandIn = (all: Entry[], trunk: string, cleared = examsIn(all)) => !!tasks[trunk] && !isAccepted(all, trunk) && tasks[trunk]!.parts.every((part) => cleared.has(part));
/** Mastered: passed itself, or covered by an exam that was passed. */
export const knownIn = (all: Entry[]) => new Set([...passedIn(all), ...[...examsIn(all)].flatMap((part) => exams[part]?.skills ?? [])]);

/** Where to pick a lesson up. Zero when it is new, finished, or has been shortened since. */
export const resumeAt = (lesson: Lesson) => { const at = place.of(lesson.id); return at < lesson.scenes.length ? at : 0; };
export const near = (lesson: Lesson, known: Set<string>) => lesson.needs.every((id) => known.has(id));
/** Anything played before stays open, also from the time before there were locks. */
export const isOpen = (lesson: Lesson, all: Entry[], known = knownIn(all)) => known.has(lesson.id) || near(lesson, known) || all.some((entry) => entry.lesson === lesson.id);
/** What to do first for a locked lesson: the deepest thing missing that can be played now. */
export function firstStep(lesson: Lesson, all: Entry[], known = knownIn(all)): Lesson {
  if (isOpen(lesson, all, known)) return lesson;
  return firstStep(lessons.find((other) => lesson.needs.includes(other.id) && !known.has(other.id))!, all, known);
}

/** The last attempt at an exam, with the skills that went wrong in it. */
export function examResult(all: Entry[], part: string) {
  const own = all.filter((entry) => entry.lesson === examId(part)), scores = own.filter((entry) => entry.kind === "record"), last = scores.at(-1);
  if (!last) return null;
  const since = scores.at(-2)?.at ?? "";
  return { passed: isPassed(all, examId(part)), right: Math.min(ASKED, last.value ?? 0), weak: [...new Set(own.filter((entry) => entry.kind === "guess" && (!since || Date.parse(entry.at) > Date.parse(since))).map((entry) => entry.scene))].filter((skill) => exams[part]!.skills.includes(skill)) };
}

/** What the menu and the map both need to know, so they never disagree. */
export function progressOf(all: Entry[]) {
  const made = lessons.filter((lesson) => lesson.scenes.length);
  const passed = passedIn(all), cleared = examsIn(all), known = knownIn(all);
  const stopped = place.all().map((one) => made.find((lesson) => lesson.id === one.lesson)).find((lesson) => lesson && resumeAt(lesson) > 0 && isOpen(lesson, all, known));
  const ready = Object.keys(exams).find((part) => !cleared.has(part) && exams[part]!.skills.every((skill) => passed.has(skill)));
  const fresh = made.find((lesson) => !known.has(lesson.id) && isOpen(lesson, all, known));
  // While someone is looking at it there is nothing to do but wait.
  const project = Object.keys(tasks).find((trunk) => mayHandIn(all, trunk, cleared) && !waiting.has(trunk));
  const next: Next | undefined = stopped ? { kind: "lesson", lesson: stopped, id: stopped.id }
    : ready ? { kind: "exam", part: ready, id: examId(ready) }
    : project ? { kind: "project", trunk: project, id: `proyek/${project}` }
    : fresh && { kind: "lesson", lesson: fresh, id: fresh.id };
  const skills = lessons.map((lesson) => {
    const { due, firm } = statusOf(all, lesson.id);
    const state: SkillState = !lesson.scenes.length ? "none"
      : due && due.getTime() <= Date.now() ? "again"
      : firm ? "firm" : passed.has(lesson.id) ? "done"
      : !isOpen(lesson, all, known) ? "locked"
      : next?.id === lesson.id ? "now" : "open";
    return { lesson, state, due };
  });
  return { made, passed, cleared, known, next, skills };
}
