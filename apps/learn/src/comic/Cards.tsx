import { type ReactNode, useEffect, useRef, useState } from "react";
import { tell } from "../Istilah";
import { Frame } from "./Frame";
import css from "./Comic.module.css";

/** `line` and `more` are scripts, see lib/istilah.ts. **two stars** make a word bold. */
export type Card = { line:string; more:string; art:ReactNode };
const strong=(script:string)=>script.split("**").map((piece,i)=>i%2?<b key={i}>{tell(piece)}</b>:<span key={i}>{tell(piece)}</span>);
/** The guard's side of the story, at night. */
export const Night = ({says,children}:{says?:string;children:ReactNode}) => <section className={css.night}>
  {says && <p><b>Server</b>{says}</p>}{children}
</section>;

/** Pages to read, with a picture each. This is where a thing gets its name. */
export function Cards({part,cards,onSeen,onNext,next}:{part:string;cards:Card[];onSeen?:(at:number)=>void;onNext:()=>void;next:string}) {
  const [at,setAt]=useState(0), last=at===cards.length-1;
  const seen=useRef(-1);
  useEffect(()=>{ if(seen.current===at) return; seen.current=at; onSeen?.(at); },[at,onSeen]);
  return <Frame part={part} shot="duo" reading focus={String(at)}
    status={<div className={css.told}><small>{at+1} dari {cards.length}. Baca pelan-pelan saja.</small><p>{strong(cards[at]!.line)}</p><p className={css.more}>{strong(cards[at]!.more)}</p></div>}
    actions={<>
      <button onClick={()=>last?onNext():setAt(at+1)}>{last?next:"Terus?"}</button>
      {at>0 && <button className={css.tool} onClick={()=>setAt(at-1)}>Sebelumnya</button>}
    </>}>{cards[at]!.art}</Frame>;
}
