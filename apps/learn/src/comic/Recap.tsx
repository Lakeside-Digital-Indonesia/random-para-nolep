import { type ReactNode, useState } from "react";
import { tell } from "../Istilah";
import { plainOf } from "../lib/istilah";
import { Frame } from "./Frame";
import { Drawing } from "./Props";
import css from "./Comic.module.css";

export type Beat = { view:string; art:ReactNode; text:string; night?:boolean };

/** The whole story on one page of four panels, opened one by one, then said in one sentence. Nothing here is graded. */
export function Recap({part,beats,line,onDone,onNext,next}:{part:string;beats:Beat[];line:string;onDone?:()=>void;onNext:()=>void;next:string}) {
  const [open,show]=useState(0), all=open===beats.length;
  return <Frame part={part} shot="strip" focus="start"
    status={<>
      <p className={all?undefined:css.task}>{all?"Kesimpulannya":"Ceritanya dari awal, dalam empat gambar."}</p>
      <p className={open?css.task:undefined}>{all?tell(line):open?tell(beats[open-1]!.text):"Buka gambarnya satu-satu."}</p>
    </>}
    actions={<button onClick={()=>{ if(all) return onNext(); show(open+1); if(open+1===beats.length) onDone?.(); }}>{all?next:open?"Terus?":"Buka gambar pertama"}</button>}>
    {beats.map(({view,art,text,night},i)=><section key={text} className={i<open?(night?css.dusk:css.day):css.shut} data-open={i<open || undefined}>
      {i<open ? <><Drawing view={view}>{art}</Drawing><h2>{plainOf(text)}</h2></> : <b aria-hidden="true">{i+1}</b>}
    </section>)}
  </Frame>;
}
