import { type ReactNode, useState } from "react";
import { journal } from "../lib/journal";
import { Scene, type SceneProps } from "./Scene";

/** One decision in a worked case. The reasoning thins out from step to step. */
export type Turn = { think: ReactNode; ask: ReactNode; options: string[]; answer: number; no: string; card: number };

/** A case worked through together, decision by decision. `view` shows it as it stands after `at` decisions. */
export function Walk({ turns, view, done, ...props }: SceneProps & { turns: Turn[]; view: (at: number) => ReactNode; done: ReactNode }) {
  const [at, setAt] = useState(0);
  const [slip, setSlip] = useState<number | null>(null);
  const now = turns[at], solved = !now;
  const pick = (i: number) => {
    if (!now) return;
    if (i === now.answer) { setSlip(null); setAt(at + 1); return; }
    setSlip(i);
    journal.add({ lesson: props.lesson, scene: "kerjain-bareng", kind: "guess", ok: false, thought: now.options[i], truth: now.no });
  };
  return (
    <Scene {...props} id="kerjain-bareng" title="Kerjain bareng" solved={solved} step={at} next="Mulai quiz" card={slip === null ? undefined : now?.card}
      ask={now ? now.think : "Kasusnya beres."} todo={now ? now.ask : "Cara mikir yang sama dipakai di quiz."}
      say={solved ? done : slip === null ? <p>Langkah {at + 1} dari {turns.length}.</p> : <p>{now!.no}.</p>}>
      <div className="case" tabIndex={0} role="group" aria-label="Kasusnya" aria-live="polite">{view(at)}</div>
      <div className="desk"><div className="options paths" role="group" aria-label="Pilih jawaban">
        {now?.options.map((option, i) => <button type="button" key={`${at}${option}`} aria-pressed={slip === i} onClick={() => pick(i)}>{option}</button>)}
      </div></div>
    </Scene>
  );
}
