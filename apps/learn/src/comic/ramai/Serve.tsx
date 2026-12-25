import { type CSSProperties, useRef, useState } from "react";
import { tell } from "../../Istilah";
import type { Mood } from "../draw";
import { Actor, Frame } from "../Frame";
import { Guard, Labels, Page } from "../Props";
import { Crowd, PACE, spell, waitOf } from "./Crowd";
import css from "../Comic.module.css";

const crowds=[10,100,1000], teams=[1,2,5,10], GOAL=10;
const hints=["Lihat antreannya. Siapa yang bikin antrean itu jalan?","Satu server ada batasnya. Coba tambah server lain."];
const after=(list:number[],now:number)=>list[(list.indexOf(now)+1)%list.length]!;

/** Free to try. A thousand people stay a thousand; what can grow is who answers them. */
export function Serve({onSolved,onHint,onNext}:{onSolved?:()=>void;onHint?:()=>void;onNext:()=>void}) {
  const [people,setPeople]=useState(1000), [guards,setGuards]=useState(1);
  const [phase,setPhase]=useState<"ready"|"running"|"done">("ready");
  const [shown,reveal]=useState(0), [solved,solve]=useState(false);
  const clock=useRef<HTMLElement>(null);
  const wait=waitOf(people,guards), quick=wait<=GOAL, running=phase==="running", done=phase==="done";
  const change=(set:(value:number)=>void,value:number)=>{ if(running) return; setPhase("ready"); set(value); };
  const dini:Mood=!done?"Biasa":quick?"Senang":wait>60?"Tidur":"Bingung";
  return <Frame part="seribu" shot="wide" tools focus={solved?"solved":"start"}
    status={<>
      <p className={css.task}>{tell("Seribu orang mengirim [request] bareng. Dini paling belakang.")}</p>
      <p>Bikin Dini menunggu paling lama {GOAL} detik. Seribu orangnya tetap datang.</p>
      {solved ? <p className={css.right}>✓ Dapat. Antreannya dibagi ke {guards} server, jadi Dini cuma menunggu {spell(wait)}.</p>
        : done ? <p className={css.hint}>{quick ? `Cepat, tapi yang datang cuma ${people} orang. Coba waktu seribu orang datang.` : `× Dini menunggu ${spell(wait)}. Server-nya cuma ${guards}, jadi yang lain harus antre.`}</p>
        : hints.slice(0,shown).map(hint=><p key={hint} className={css.hint}>{hint}</p>)}
    </>}
    actions={solved ? <button onClick={onNext}>Lanjut</button> : <>
      <div className={css.pair}>
        <button className={`${css.tool} ${css.cycle}`} aria-disabled={running} onClick={()=>change(setPeople,after(crowds,people))}>{people} orang</button>
        <button className={`${css.tool} ${css.cycle}`} aria-disabled={running} onClick={()=>change(setGuards,after(teams,guards))}>{guards} server</button>
      </div>
      <div className={css.pair} data-main="">
        {shown<hints.length && <button className={css.tool} onClick={()=>{ if(running) return; setPhase("ready"); reveal(shown+1); onHint?.(); }}>{shown?"Colek lagi":"Colek dikit"}</button>}
        <button aria-disabled={running} onClick={()=>{ if(!running) setPhase("running"); }}>{running?"Lagi dilayani…":"Buka pintunya"}</button>
      </div>
    </>}>
    <Actor cat="Dini" mood={dini}>{!done?(running?"Giliranku kapan?":"Aku paling belakang…"):quick?"Kebuka!":wait>60?"Zzz… sudah belum?":"Lama, ya…"}</Actor>
    <section className={css.devices}>
      <div className={css.line}>
        <Crowd people={people} guards={guards} phase={phase} clock={clock} onDone={()=>{
          setPhase("done");
          if(people===1000 && quick) {solve(true);onSolved?.();}
        }}/>
        <div className={css.staff} style={{"--across":guards>2?2:1} as CSSProperties}>
          {Array.from({length:guards},(_,i)=><svg key={i} viewBox="0 -2 200 242" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><g fill="var(--ink-strong)"><Guard mood={done && quick?"senang":!done && !quick?"kewalahan":"jaga"}/></g></svg>)}
        </div>
      </div>
      {done && <svg className={css.arrived} viewBox="-30 -8 120 90" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" aria-hidden="true"><Page x={0} y={0}/></svg>}
      <strong ref={clock} className={css.clock} data-long={!quick || undefined} hidden={phase==="ready"} aria-hidden="true"/>
      <Labels><span>1 server membalas {PACE} request per detik</span></Labels>
    </section>
    <Actor cat="Raka" mood={solved?"Senang":done && !quick?"Kaget":"Biasa"}>{solved?"Semua kebagian!":done && !quick?"Aduh, kasihan Dini.":`${people} orang datang!`}</Actor>
  </Frame>;
}
