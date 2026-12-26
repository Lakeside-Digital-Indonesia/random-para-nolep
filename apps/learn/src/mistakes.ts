import { type Lesson, isComputer, lessons } from "./lessons";
import { examId, exams } from "./lessons/kasus-ujian";
import { type Entry, wrongGuesses } from "./lib/journal";

/**
 * What the journal can say about a mistake in a NOL lesson. A right guess does not keep its question, so nothing here
 * claims that this one question was answered well later, only what happened to the part it belongs to.
 */
export type Trace = {
  scene: string;
  /** The name of the part. Missing when the lesson has no such part any more. */
  part?: string;
  last: string;
  /** Finishing the part right after a mistake can be the same round. `clean` is a later, whole round without a mistake or a hint. */
  since: { state: "open" | "done" } | { state: "clean"; at: string };
};
export type Guess = { thought: string; truth: string; times: number; trace?: Trace };
export type Group = { id: string; name: string; /** Set for the lessons that trace their mistakes. */ nol?: Lesson; guesses: Guess[] };

const PARTS: Record<string, string> = { kejadian: "Kejadian", coba: "Coba sendiri", kesimpulan: "Kesimpulan", ulang: "Tes ulang" };
/** A wrong answer stays pressable in some comics. Two taps this close are one mistake. */
const DOUBLE_TAP = 1000;

const time = (entry: Entry) => Date.parse(entry.at);
const nameOf = (id: string) => {
  const part = Object.keys(exams).find((one) => examId(one) === id);
  return part ? `Ujian ${exams[part]!.name}` : lessons.find((lesson) => lesson.id === id)?.name ?? "Materi lama";
};

function sinceOf(all: Entry[], last: Entry): Trace["since"] {
  const later = all.filter((entry) => entry.lesson === last.lesson && entry.scene === last.scene && time(entry) > time(last)).sort((a, b) => time(a) - time(b));
  const finished = later.filter((entry) => entry.kind === "solved");
  const clean = finished.filter((end, i) => {
    const start = finished[i - 1];
    return start && !later.some((entry) => time(entry) > time(start) && time(entry) < time(end) && (entry.kind === "hint" || (entry.kind === "guess" && !entry.ok)));
  }).at(-1);
  return clean ? { state: "clean", at: clean.at } : { state: finished.length ? "done" : "open" };
}

/** Repeated and not yet cleared first, cleared last. */
const rank = ({ times, trace }: Guess) => (trace?.since.state === "clean" ? 2 : times > 1 ? 0 : 1);

/** By lesson, the newest first. The same mistake made twice is one row that says so. In a NOL lesson it also has to be in the same part. */
export function groupsOf(all: Entry[]): Group[] {
  const groups = new Map<string, Group>(), rows = new Map<string, { guess: Guess; seen: number }>();
  for (const entry of wrongGuesses(all)) {
    const { lesson, scene, thought = "" } = entry, truth = typeof entry.truth === "string" ? entry.truth.trim() : "";
    const nol = lessons.find((one) => one.id === lesson && isComputer(one));
    const group = groups.get(lesson) ?? { id: lesson, name: nameOf(lesson), nol, guesses: [] };
    groups.set(lesson, group);
    const key = JSON.stringify([lesson, nol && scene, thought, truth]), row = rows.get(key);
    if (row) {
      if (!nol || row.seen - time(entry) > DOUBLE_TAP) row.guess.times++;
      row.seen = time(entry);
      continue;
    }
    const guess: Guess = { thought, truth, times: 1, ...(nol && { trace: { scene, part: Object.hasOwn(PARTS, scene) ? PARTS[scene] : undefined, last: entry.at, since: sinceOf(all, entry) } }) };
    rows.set(key, { guess, seen: time(entry) });
    group.guesses.push(guess);
  }
  for (const group of groups.values()) if (group.nol) group.guesses.sort((a, b) => rank(a) - rank(b));
  return [...groups.values()];
}
