import { type Entry, statusOf } from "../lib/journal";

/** The part these rounds are written under in the journal. */
export const ROUND = "ulang";

/**
 * Which case is next, and in which state it starts, from the journal alone. Every miss and every round that did not count
 * moves it on, so leaving halfway and coming back never brings the question that was just explained.
 */
export function turnOf(all: Entry[], lesson: string) {
  const own = all.filter((entry) => entry.lesson === lesson).sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  const since = own.slice(own.map((entry) => entry.kind === "passed" && entry.ok === true).lastIndexOf(true) + 1);
  const turn = since.filter((entry) => entry.ok === false && (entry.kind === "passed" || (entry.kind === "guess" && entry.scene === ROUND))).length;
  return { which: statusOf(all, lesson).reviews ? 1 as const : 0 as const, turn };
}
