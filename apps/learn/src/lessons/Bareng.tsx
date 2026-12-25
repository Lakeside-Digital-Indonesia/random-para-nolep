import { Fragment, type ReactNode, useState } from "react";
import { journal } from "../lib/journal";
import { Code, Line, Tag } from "../toys/Code";
import { Page } from "../toys/Page";
import { Scene, type SceneProps } from "./Scene";

export type Mark = "h1" | "h2" | "li" | "p";
/** One line of the worked example: how to think about it, and what to say when it goes wrong. */
export type Step = { text: string; mark: Mark; think: ReactNode; no: string };
const LOOKS: Record<Mark, string | undefined> = { h1: "big", h2: "mid", li: "dot", p: undefined };

type Props = SceneProps & { steps: Step[]; marks: Mark[]; address: string; done: ReactNode; /** The theory card behind each mark. */ cards: Partial<Record<Mark, number>> };

/** Worked together: the reasoning is spoken out at first, then left to the learner line by line. */
export function Guided({ steps, marks, address, done, cards, ...props }: Props) {
  const [at, setAt] = useState(0);
  const [slip, setSlip] = useState<Mark | null>(null);
  const now = steps[at], solved = !now;
  const pick = (mark: Mark) => {
    if (!now) return;
    if (mark === now.mark) { setSlip(null); setAt(at + 1); return; }
    setSlip(mark);
    journal.add({ lesson: props.lesson, scene: "kerjain-bareng", kind: "guess", ok: false, thought: `"${now.text}" ditandai ${mark}`, truth: now.no });
  };
  return (
    <Scene {...props} id="kerjain-bareng" title="Kerjain bareng" solved={solved} step={at} card={slip ? cards[now!.mark] : undefined} next="Mulai quiz"
      ask={now ? now.think : "Semua baris sudah punya tag."} todo={now ? <>Pilih tag untuk <b>{now.text}</b></> : "Cara mikir yang sama dipakai di quiz."}
      say={solved ? done : slip && <p>{now!.no}.</p>}>
      <Page address={address}>
        {steps.map(({ text, mark }, i) => (i >= at ? <span className={i === at ? "plain lit" : "plain"} key={text}>{text} </span> : <p className={LOOKS[mark]} key={text}>{text}</p>))}
      </Page>
      <Code title="halaman.html" still={solved}>
        {steps.map(({ text, mark }, i) => (
          <Fragment key={text}>
            {i < at && mark === "li" && steps[i - 1]?.mark !== "li" && <Line><Tag>&lt;ul&gt;</Tag></Line>}
            <Line hot={i === at} indent={i < at && mark === "li" ? 1 : 0}>
              {i === at && <span className="choice" role="group" aria-label={`Tanda untuk: ${text}`}>{marks.map((one) => <button type="button" key={one} aria-pressed={slip === one} onClick={() => pick(one)}>&lt;{one}&gt;</button>)}</span>}
              {i < at && <Tag>&lt;{mark}&gt;</Tag>}<span className={i > at ? "dim" : undefined}>{text}</span>{i < at && <Tag>&lt;/{mark}&gt;</Tag>}
            </Line>
            {i < at && mark === "li" && steps[i + 1]?.mark !== "li" && <Line><Tag>&lt;/ul&gt;</Tag></Line>}
          </Fragment>
        ))}
      </Code>
    </Scene>
  );
}
