import { type ReactNode, useState } from "react";
import { tell } from "../Istilah";
import { plainOf } from "../lib/istilah";
import type { Cat, Mood } from "./draw";
import { Actor, Answers, Frame } from "./Frame";
import { Drawing, Labels } from "./Props";
import css from "./Comic.module.css";

type Choice = { text:string; right?:boolean; why:string; /** The plain version, for the notes. */ truth?:string };
export type Case = { id:string; ask:string; todo:string; choices:Choice[]; cat:Cat; first:Mood; says:[first:string,wrong:string,right:string]; labels:string[]; art:(right:boolean)=>ReactNode };
export type Guess = { id:string; right:boolean; thought:string; truth:string };

/** Where the answer will be, until it is found. */
export const Unknown = ({x}:{x:number}) => <text x={x} y="140" textAnchor="middle" stroke="none" fontFamily="var(--display)" fontStyle="italic" fontWeight="700" fontSize="120">?</text>;

/** The same idea in places it was never shown. */
export function Cases({part,cases,onGuess,onSolved,onNext,next}:{part:string;cases:Case[];onGuess?:(guess:Guess)=>void;onSolved?:()=>void;onNext:()=>void;next:string}) {
  const [at,setAt]=useState(0), [picked,pick]=useState<number|null>(null);
  const now=cases[at]!, choice=picked===null?undefined:now.choices[picked]!, right=!!choice?.right, last=at===cases.length-1;
  return <Frame part={part} shot="duo" tools focus={`${at}${right}`}
    status={<>
      <p className={css.task}>{tell(now.ask)}</p>
      <p>{tell(now.todo)}</p>
      {choice && <p className={right?css.right:css.hint}>{right?"✓":"×"} {tell(choice.why)}</p>}
    </>}
    actions={right ? <button onClick={()=>{ if(last) return onNext(); setAt(at+1); pick(null); }}>{last?next:"Lanjut"}</button>
      : <Answers list={now.choices.map(one=>one.text)} missed={i=>picked===i} onPick={i=>{
          const one=now.choices[i]!;
          pick(i);
          onGuess?.({id:now.id,right:!!one.right,thought:`${plainOf(now.todo)} ${one.text}`,truth:one.truth ?? ""});
          if(one.right && last) onSolved?.();
        }}/>}>
    <section className={css.devices}>
      <Drawing view="0 0 420 180">{now.art(right)}</Drawing>
      <Labels>{now.labels.map(label=><span key={label}>{label}</span>)}</Labels>
    </section>
    <Actor cat={now.cat} mood={right?"Senang":choice?"Bingung":now.first}>{now.says[right?2:choice?1:0]}</Actor>
  </Frame>;
}
