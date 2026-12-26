import type { Display, Experiment } from "./Experiment";
import type { Choice } from "./kasus-ulang";

export type Round = { ask: string; more?: string; task: string; says: string; before: Display; choices: Choice[]; found: string; after: Display };

/** Which buttons are right, by place. The same place in every round lets someone through who only presses it again. */
export const places = (choices: Choice[]) => choices.flatMap(({ belief }, i) => belief ? [] : [i]).join();

/**
 * One question in several rounds. A miss brings the next one, where another answer is right. `then` is the screen with
 * the verdict of a right one. A choice with an `after` of its own shows what came of that choice.
 * After two misses help stands beside the way on, since a fourth button under three answers falls off the smallest phones.
 */
export function quiz(rounds: Round[], hint: string, then: (round: Round) => Experiment, turn = 0, hinted = false): Experiment {
  if (rounds.length > 1 && new Set(rounds.map(({ choices }) => places(choices))).size === 1) throw new Error(`The right answer never moves: ${rounds[0]!.task}`);
  const now = rounds[turn % rounds.length]!;
  return {
    feedback: "guess", ask: now.ask, more: now.more, task: now.task, says: now.says, display: now.before,
    moves: now.choices.map(({ label, miss, belief, after = now.after }) => ({
      label, assessment: belief ? { thought: belief[0], truth: belief[1] } : "correct" as const,
      next: (): Experiment => miss ? { ask: now.found, more: miss, display: after, says: "Oh, bukan itu.",
        moves: [{ label: "Coba yang lain", next: () => quiz(rounds, hint, then, turn+1, hinted) },
          ...(turn >= 1 && !hinted ? [{ label: "Minta petunjuk", assessment: "hint" as const, next: (): Experiment => ({
            ask: "Cara mengerjakan soal berikutnya:", more: hint, display: after, says: "Pelan-pelan.", moves: [{ label: "Coba yang lain", next: () => quiz(rounds, hint, then, turn+1, true) }],
          }) }] : [])] } : then(now),
    })),
  };
}
