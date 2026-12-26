import { useEffect, useState } from "react";
import { tell } from "../Istilah";
import { Actor, Answers, Frame } from "../comic/Frame";
import { Drawing, Labels, Phone } from "../comic/Props";
import { Recap } from "../comic/Recap";
import css from "../comic/Comic.module.css";
import { journal } from "../lib/journal";
import { plainOf } from "../lib/istilah";
import { type SceneProps, useSolved } from "./Scene";

import { type Display, type Experiment, Explore, type Past, picture } from "./Experiment";
export { type Experiment, picture, spaces } from "./Experiment";

type Trial = {
  ask: string; task: string; before: Display;
  choices: [string, string]; correct: 0 | 1;
  success: [Display, string]; miss: [Display, string];
  says: [string, string, string];
};

/** What the first part of a lesson leaves for the second to look back at. Gone once taken, so a new run never shows an old one. */
const left = new Map<string, Past[]>();

/** A retry restores the starting state, including any simulated files or running apps. */
export function trials(part: "kejadian" | "coba", /** Which of the four challenges it starts with. Null for an opening that asks nothing. */ first: number | null, ...tasks: (Trial | (() => Experiment))[]) {
  return function Practice({ lesson, onNext }: SceneProps) {
    const [at, advance] = useState(0), [past] = useState(() => [...left.get(lesson) ?? []]);
    useEffect(() => { left.delete(lesson); }, [lesson]);
    const [choice, pick] = useState<number | null>(null);
    const [completed, setCompleted] = useState(false);
    const last = at === tasks.length - 1;
    const current = tasks[at]!;
    useSolved(lesson, part, last && (typeof current === "function" ? completed : choice === current.correct));
    if (typeof current === "function") return <Explore key={at} start={current} part={part} number={first === null ? undefined : first+at} past={past}
      onMove={(assessment, complete) => {
        if (assessment === "hint") journal.add({ lesson, scene: part, kind: "hint" });
        else if (assessment) journal.add({ lesson, scene: part, kind: "guess", ok: assessment === "correct",
          ...(typeof assessment === "object" && assessment) });
        if (last && complete) setCompleted(true);
      }} finish={() => {
        if (!last) return advance(at+1);
        if (part === "kejadian") left.set(lesson, past);
        onNext();
      }} />;
    const now = current;
    const right = choice === now.correct;
    const result = choice === null ? null : right ? now.success : now.miss;
    const display = result?.[0] ?? now.before;
    const feedback = result ? right ? "right" : "wrong" : undefined;

    function choose(index: number) {
      const ok = index === now.correct;
      journal.add({ lesson, scene: part, kind: "guess", ok,
        ...(!ok && { thought: plainOf(now.task + " " + now.choices[index]), truth: plainOf(now.success[1]) }) });
      pick(index);
    }
    function resume() {
      if (right && last) return onNext();
      if (right) advance(at + 1);
      pick(null);
    }
    return <>
      <h1 className="sr">{plainOf(now.ask)}</h1>
      <Frame part={part} shot="duo" tools feedback={feedback} focus={at + "-" + choice}
        status={<>
          <p className={css.task}>{first !== null && `${first+at}/4 · `}{choice === null ? tell(now.ask) : now.choices[choice]}</p>
          <p>{tell(result?.[1] ?? now.task)}</p>
        </>}
        actions={result ? <button onClick={resume}>{right ? "Lanjut" : "Coba lagi"}</button>
          : <Answers list={now.choices} missed={() => false} onPick={choose} />}>
        <section className={css.devices}>
          {display.canvas ? display.art : <Drawing view={display.view ?? "0 0 420 180"}>{display.art}</Drawing>}
          <Labels><span>{display.label}</span></Labels>
        </section>
        <Actor cat="Dini" mood={right ? "Senang" : result ? "Bingung" : "Biasa"} feedback={feedback}>
          {now.says[right ? 2 : result ? 1 : 0]}
        </Actor>
      </Frame>
    </>;
  };
}

type Panel = [string, Display];
export function summary(panels: [Panel, Panel, Panel, Panel], line: string) {
  const beats = panels.map(([text, display]) => ({ view: "0 0 420 180", text, art: display.art }));
  return function End({ lesson, onNext }: SceneProps) {
    const [done, finish] = useState(false);
    useSolved(lesson, "kesimpulan", done);
    return <>
      <h1 className="sr">Kesimpulan</h1>
      <Recap part="kesimpulan" beats={beats} line={line} onNext={onNext} next="Selesai" onDone={() => finish(true)} />
    </>;
  };
}

export function points(score: number, bonus = 0) {
  return picture(<>
    {Array.from({ length: score + bonus }, (_, i) => <circle key={i}
      cx={90 + 80*(i%4)} cy={score + bonus <= 4 ? 90 : 49 + 82*Math.floor(i/4)}
      r="31" fill={i < score ? "var(--accent)" : "var(--signal)"} />)}
  </>, bonus ? `Poin ${score} · Baru ${bonus}` : `Layar · ${score} poin`);
}
