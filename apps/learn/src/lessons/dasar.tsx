import { useEffect, useState } from "react";
import { Recap } from "../comic/Recap";
import { journal } from "../lib/journal";
import { type SceneProps, useSolved } from "./Scene";

import { type Display, type Experiment, Explore, type Past, picture } from "./Experiment";
export { type Experiment, picture, spaces } from "./Experiment";

/** What the first part of a lesson leaves for the second to look back at. Gone once taken, so a new run never shows an old one. */
const left = new Map<string, Past[]>();

/** The challenges of one part, one after the other. */
export function trials(part: "kejadian" | "coba", /** Which of the four challenges it starts with. Null for an opening that asks nothing. */ first: number | null, ...tasks: (() => Experiment)[]) {
  function Practice({ lesson, onNext }: SceneProps) {
    const [at, advance] = useState(0), [past] = useState(() => [...left.get(lesson) ?? []]);
    useEffect(() => { left.delete(lesson); }, [lesson]);
    const [completed, setCompleted] = useState(false);
    const last = at === tasks.length - 1;
    const current = tasks[at]!;
    useSolved(lesson, part, last && completed);
    return <Explore key={at} start={current} part={part} number={first === null ? undefined : first+at} past={past}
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
  }
  // The test of the instructions walks through every screen from here.
  return Object.assign(Practice, { tasks });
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
