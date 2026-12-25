import { Fragment, type ReactNode, useId } from "react";
import { MARK, terms } from "./lib/istilah";
import css from "./Istilah.module.css";

/** A technical word with its everyday one, and its meaning one press away. */
export function Istilah({ word }: { word: string }) {
  const id = useId(), key = word.toLowerCase(), term = terms[key];
  if (!term) throw new Error(`"${word}" is not in lib/istilah.ts`);
  return (
    <span className={css.term} data-istilah={key}>
      <button type="button" popoverTarget={id}>{word}{term.plain && <i>/{term.plain}</i>}</button>
      <span id={id} popover="auto" className={css.meaning} role="note"><b>{key}</b> {term.means}</span>
      {/* Keeps a full stop or -nya on the same line. */}{"\u2060"}
    </span>
  );
}

/** For places that also take ready-made pieces: only a plain sentence is read as a script. */
export const read = (piece: ReactNode) => (typeof piece === "string" ? tell(piece) : piece);

/** A script with its marks turned into words that can be pressed. */
export const tell = (script: string) => script.split(MARK).map((piece, i) => (i % 2 ? <Istilah key={i} word={piece} /> : <Fragment key={i}>{piece}</Fragment>));
