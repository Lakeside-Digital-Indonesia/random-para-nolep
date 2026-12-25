import { type ReactNode, useState } from "react";
import { read } from "../Istilah";
import { ActionButton } from "../ui/controls/Action";
import type { Card } from "./cards";
import { Pane } from "./Pane";
import css from "./Theory.module.css";

/** A small page with a few choices under it. */
export function Try<T extends string>({ label, options, children }: { label: string; options: [T, string][]; children: (picked: T) => ReactNode }) {
  const [picked, setPicked] = useState(options[0]![0]);
  return (
    <div className="try">
      <div className="screen-page" aria-live="polite">{children(picked)}</div>
      <div className="choices" role="group" aria-label={label}>{options.map(([id, name]) => <button type="button" key={id} aria-pressed={picked === id} onClick={() => setPicked(id)}>{name}</button>)}</div>
    </div>
  );
}

/** What is on a card, without the frame around it. */
export const TheoryCard = ({ card }: { card: Card }) => (
  <>
    <Pane className="lesson-text" label="Penjelasan">
      <p>{read(card.text)}</p>
      <p className="sample">{card.code}</p>
      <p className="rule"><b>Pegangan</b><span>{read(card.rule)}</span></p>
    </Pane>
    <card.Demo />
  </>
);

/** All cards inside a dialog, opened at the one that is needed. */
export function TheoryBook({ cards, start, onDone }: { cards: Card[]; start: number; onDone: () => void }) {
  const [at, setAt] = useState(start);
  const card = cards[at]!;
  return (
    <div className={css.book}>
      <h1 tabIndex={-1}>{card.name}</h1>
      <div className="tabs" role="group" aria-label="Pilih kartu teori">{cards.map((one, i) => <button type="button" key={one.name} aria-pressed={i === at} onClick={() => setAt(i)}>{one.name}</button>)}</div>
      <div className={css.spread} key={at}><TheoryCard card={card} /></div>
      <ActionButton onClick={onDone}>Balik main</ActionButton>
    </div>
  );
}
