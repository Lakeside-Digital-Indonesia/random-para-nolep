import { type ReactNode, useEffect, useRef } from "react";
import { Backdrop, type Pose, Side } from "./Side";
import { Top } from "./Top";
import css from "./ui/controls/Controls.module.css";

export { ActionButton, Alert, NavLink, Submit } from "./ui/controls/Action";
export { Board } from "./ui/controls/Board";
export { Area, Field } from "./ui/controls/Field";
export { useForm } from "./ui/controls/useForm";

/** The frame and the form pieces shared by the account, project and admin screens. */
export const Bar = Top;

export function Screen({ name, tone, mark, pose, title, bar, head, detail, told, tape = { front: title, back: head }, kind, children }: { name: string; tone: "lanjut" | "ulang" | "peta" | "catatan"; mark: string; pose: Pose; title: string; bar?: ReactNode; /** The title of the box beside the cat. */ head?: string; detail: ReactNode; /** Set when the detail says something the rest does not, so a phone shows it too. */ told?: boolean; /** What the strips say. Left out, they repeat the title and the head. */ tape?: { front: string; back?: string }; /** Extra class for the readable half. */ kind?: string; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null), box = <>{head && <h2>{head}</h2>}{detail}</>;
  useEffect(() => { heading.current?.focus({ preventScroll: true }); scrollTo({ top: 0 }); }, []);
  return (
    <div className="home gate" data-tone={tone} data-name={name}>
      <Bar>{bar}</Bar>
      <main>
        <Backdrop word={mark} />
        <div className={`form ${css.form}${kind ? ` ${kind}` : ""}`}><h1 ref={heading} tabIndex={-1}>{title}</h1>{told && <div className="told">{box}</div>}{children}</div>
        <Side name={name} mark={mark} pose={pose} tape={tape}>{box}</Side>
      </main>
    </div>
  );
}
