import { type ReactNode, useRef, useState } from "react";
import { tell } from "../Istilah";
import { Actor, Frame } from "../comic/Frame";
import { Drawing, Labels } from "../comic/Props";
import type { Mood } from "../comic/draw";
import type { Feedback } from "../comic/Feedback";
import css from "../comic/Comic.module.css";
import { plainOf } from "../lib/istilah";

export type Display = { art: ReactNode; label: string; legend?: string[]; canvas?: boolean; view?: string };
/** Each action builds the next observation on demand. Only an explicit conclusion ends the task. */
type Move = {
  label: string;
  next: () => Experiment;
  assessment?: "correct" | "hint" | { thought: string; truth: string };
};
/** What there is to do or to answer, in one sentence. It is the only bold line, so a learner in a hurry can go by it alone. */
export type Told = { task: string; more?: string } | { task?: undefined; /** Why it is so, or what to keep in mind. */ more: string };
export type Experiment = Told & {
  /** What is going on, or what just happened. */
  ask: string;
  says: string;
  display: Display;
  /** Follows from the assessment that led here. Name one when the verdict has to wait for the evidence, or null for none. */
  feedback?: Feedback | null;
  /** How Dini takes it, when the feedback does not say enough. */
  mood?: Mood;
} & ({ moves: Move[] } | { complete: true; /** What the way on says, when “Lanjut” is too little. */ go?: string });

const verdict = (assessment: Move["assessment"]) =>
  assessment === "correct" ? "right" : typeof assessment === "object" ? "wrong" : assessment;

/** A screen that was left, and what was pressed there when there was something to choose. */
export type Past = { step: Experiment; number?: number; picked?: string };

export function Explore({ start, part, number, finish, onMove, past }: {
  start: () => Experiment; part: string; /** Which of the four challenges this is. A review has only one. */ number?: number; finish: () => void;
  onMove?: (assessment: Move["assessment"], complete: boolean) => void;
  /** Shared by the challenges of one part, so a new one can still look at the last. */
  past?: Past[];
}) {
  const [step, show] = useState(start);
  const [turn, advance] = useState(0);
  // How many screens back is being looked at. Nothing there can be answered again, so looking never touches the journal.
  const [ago, look] = useState(0);
  const own = useRef<Past[]>([]), trail = past ?? own.current;
  const moves = "moves" in step ? step.moves : null;
  const feedback = step.feedback ?? undefined;
  function act({ next, assessment, label }: Move) {
    const result = next();
    trail.push({ step, number, ...(moves!.length > 1 && { picked: label }) });
    onMove?.(assessment, "complete" in result);
    show({ ...result, feedback: result.feedback === undefined ? verdict(assessment) : result.feedback });
    advance(turn + 1);
  }
  if (ago) return <Before {...trail.at(-ago)!} key={ago} part={part} back={ago < trail.length ? () => look(ago + 1) : undefined} last={ago === 1} on={() => look(ago - 1)} />;
  return <>
    <h1 className="sr">{plainOf(step.ask)}</h1>
    <Frame part={part} shot="duo" feedback={feedback} tools turn={turn} focus={step.ask} back={trail.length ? () => look(1) : undefined}
      count={number ? `${number}/4` : undefined} status={<Words step={step} />}
      actions={moves ? moves.map((move, i) => <button key={i} onClick={() => act(move)}>{move.label}</button>)
        : <button onClick={() => { trail.push({ step, number }); finish(); }}>{"go" in step && step.go || (onMove ? "Lanjut" : "Main lagi")}</button>}>
      <Scenery step={step} />
    </Frame>
  </>;
}

/** What happened and why in plain type, and under it the one thing to do. */
const Words = ({ step: { ask, more, task }, picked }: { step: Experiment; picked?: string }) => <>
  <p className={css.task}>{tell(ask)}</p>
  {more && <p className={css.task}>{tell(more)}</p>}
  {task && <p>{tell(task)}</p>}
  {picked && <p className={css.task}>Kamu memilih “{picked}”.</p>}
</>;

function Scenery({ step }: { step: Experiment }) {
  const { art, label, legend, canvas, view = "0 0 420 180" } = step.display, feedback = step.feedback ?? undefined;
  return <>
    <section className={css.devices}>
      {canvas ? art : <Drawing view={view}>{art}</Drawing>}
      {legend && <span className="sr">{label}</span>}
      <Labels>{legend ? legend.map(item => <span key={item}>{item}</span>) : <span>{label}</span>}</Labels>
    </section>
    <Actor cat="Dini" feedback={feedback} mood={step.mood ?? ("complete" in step || feedback === "right" ? "Senang" : feedback === "wrong" ? "Bingung" : "Biasa")}>{step.says}</Actor>
  </>;
}

/** An earlier screen as it was, to read only. */
function Before({ step, number, picked, part, back, last, on }: Past & { part: string; back?: () => void; last: boolean; on: () => void }) {
  return <>
    <h1 className="sr">Tadi: {plainOf(step.ask)}</h1>
    <Frame part={part} shot="duo" feedback={step.feedback ?? undefined} tools focus={step.ask}
      count={number ? `Tadi · ${number}/4` : "Tadi"} status={<Words step={step} picked={picked} />}
      actions={<div className={css.walk}>{back && <button onClick={back}>Mundur</button>}<button onClick={on}>{last ? "Kembali ke soal" : "Maju"}</button></div>}>
      <Scenery step={step} />
    </Frame>
  </>;
}

export function picture(art: ReactNode, label: string): Display {
  return { art, label };
}

export type Marks = {
  /** Boxes right after what is running that were let go just now. */
  freed?: number;
  /** What still has to fit, one letter a box. Whatever is over hangs outside the row. */
  waiting?: string;
  /** Letters in the RAM row to look at. */
  look?: string;
  /** Look at the storage row. */
  lookSaved?: boolean;
};
/** Each row has its own capacity. The letters identify what occupies it. */
export function spaces(work: string, disk: string, capacity = 8, { freed = 0, waiting = "", look = "", lookSaved }: Marks = {}): Display {
  const wide = 336/capacity, over = Math.max(0, work.length + waiting.length - capacity);
  return { ...picture(<>
    {[work + waiting, disk].map((row, i) => <g key={i} transform={`translate(6 ${16+i*82})`}>
      <text x="0" y="43" fontWeight="bold" stroke="none" fontSize={i ? "19" : "25"}>{i ? "Simpan" : "RAM"}</text>
      {row.padEnd(i ? 8 : capacity, " ").split("").map((item, j) => {
        const width = i ? 37 : wide-5, outside = !i && j >= capacity;
        const waits = !i && j >= work.length && item !== " ", fresh = !i && j >= work.length && j < work.length + freed;
        const lit = item !== " " && !waits && (i ? lookSaved : look.includes(item));
        return <g key={j} transform={`translate(${76+(i ? 42 : wide)*j + (outside ? 14 : 0)} 0)${outside ? " rotate(7)" : ""}`}>
          <rect width={width} height="64" rx="5" strokeWidth={lit ? 5 : 3} strokeDasharray={waits || fresh ? "7 6" : undefined}
            fill={lit ? "var(--tone-hint)" : item === " " || waits ? "var(--text)" : i ? "var(--signal)" : "var(--accent)"} />
          {lit && <path d={`M${width/2-8}-14h16l-8 9z`} stroke="none" />}
          <text x={width/2} y="43" fontSize="32" fontWeight="bold" stroke="none" textAnchor="middle">{fresh && !waits ? "+" : item}</text>
        </g>;
      })}
      {!i && over > 0 && <path d="M414-8v80" strokeWidth="6" />}
    </g>)}
  </>, `Sisa RAM ${capacity-work.length} · Penyimpanan ${8-disk.length}`),
    ...(over > 0 && { view: `0 0 ${Math.ceil(430 + over*wide)} 180` }) };
}
