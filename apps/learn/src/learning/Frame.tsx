import { type ReactNode, useEffect, useRef } from "react";
import { read } from "../Istilah";
import { isCalm } from "../lib/settings";
import { ActionButton } from "../ui/controls/Action";
import css from "./Board.module.css";
import { useChosenLine } from "./useChosenLine";
import { useTyping } from "./useTyping";

/**
 * The parts every exercise is made of. They only draw what they are told: what counts as
 * right, and what is written down, stays with the scene that uses them.
 */

type FrameProps = {
  title: string;
  controls?: ReactNode;
  solved: boolean;
  task: ReactNode;
  reply: ReactNode;
  moves: ReactNode;
  children: ReactNode;
};

/** The task, the toy, what happened, and one way forward, always in that order. */
export function Frame({ title, controls, solved, task, reply, moves, children }: FrameProps) {
  const heading = useRef<HTMLHeadingElement>(null), root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }, []);
  useChosenLine(root);
  useTyping(root);
  return (
    <div ref={root} className={`scene ${css.board}`} data-solved={solved || undefined}>
      <div className="ask">
        <h1 ref={heading} tabIndex={-1} aria-describedby="tugas">{title}</h1>
        {controls}
        {task}
      </div>
      <div className="toy">{children}</div>
      <footer className="dock">
        {reply}
        {moves}
      </footer>
    </div>
  );
}

type TaskProps = {
  /** What is going on, in one short sentence. */
  ask: ReactNode;
  /** The one thing to do now. It is the loudest line on the screen until it is done. */
  todo: ReactNode;
  /** Changes when the task changes, so the eye is called back to it. */
  step?: string | number;
  /** Nothing left to do here. The box stays, quieter and ticked. */
  done?: boolean;
};
export function Task({ ask, todo, step, done }: TaskProps) {
  return (
    <div id="tugas" className="todo" aria-live="polite" aria-atomic="true" data-done={done || undefined}>
      <div className="instruction" key={step}>
        {ask && <div className="task">{read(ask)}</div>}
        <p>{read(todo)}</p>
      </div>
    </div>
  );
}

export type Tone = "right" | "wrong";
/** What just happened, with the hints that are open under it. */
export function Reply({ tone, hints = [], children }: { tone?: Tone; hints?: string[]; children?: ReactNode }) {
  // A new reply catches the eye once, also when one wrong answer follows another.
  const reply = useRef<HTMLDivElement>(null), said = useRef(""), open = useRef(0);
  useEffect(() => {
    const node = reply.current!, text = node.textContent ?? "";
    if (text === said.current) return;
    said.current = text;
    // Where this scrolls by itself, the newest is in view: the hint that was just opened, or else the answer above them.
    if (hints.length > open.current) node.scrollTop = node.scrollHeight;
    else if (tone) node.scrollTop = 0;
    open.current = hints.length;
    if (tone && !isCalm()) node.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { duration: 320, easing: "steps(7)" });
  });
  return (
    <div className="say" role="status" ref={reply} data-tone={tone} tabIndex={hints.length ? 0 : undefined}>
      {children}
      {hints.map((hint) => <p className="hint" key={hint}>{read(hint)}</p>)}
    </div>
  );
}

type MovesProps = {
  solved: boolean;
  /** Opens the next hint. Left out when there is none to open. */
  hint?: { label: string; open: () => void };
  /** Opens the theory that helps with the last answer. */
  theory?: () => void;
  /** Another button for the scene. */
  action?: ReactNode;
  next: string;
  onNext: () => void;
};
/** What can be pressed under the reply. Theory or an action of the scene takes the place of the way forward until it is solved. */
export function Moves({ solved, hint, theory, action, next, onNext }: MovesProps) {
  return (
    <div className="moves">
      {hint && !(theory && action) && <ActionButton variant="quiet" onClick={hint.open}>{hint.label}</ActionButton>}
      {theory && <ActionButton variant="quiet" onClick={theory}>Lihat teorinya</ActionButton>}
      {action}
      {(solved || (!action && !theory)) && <ActionButton disabled={!solved} onClick={onNext}>{next}</ActionButton>}
    </div>
  );
}
