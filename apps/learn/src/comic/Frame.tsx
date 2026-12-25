import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";
import { isCalm, useSettings } from "../lib/settings";
import { Portrait } from "./Portrait";
import type { Cat, Mood } from "./draw";
import css from "./Comic.module.css";

export function Actor({cat,mood,children}:{cat:Cat;mood:Mood;children:ReactNode}) {
  return <section className={cat==="Dini"?css.dini:css.raka} data-mood={mood}>
    <p><b>{cat}</b>{children}</p>
    <div className={css.actor}><Portrait cat={cat} mood={mood}/></div>
  </section>;
}

type FrameProps = {
  part:string;
  /** How the panels are cut. */
  shot:"wide"|"phone"|"laptop"|"duo"|"strip";
  stage?:RefObject<HTMLDivElement|null>;
  children:ReactNode;
  status:ReactNode;
  actions:ReactNode;
  /** When this changes, the first button is the next thing to press. Null leaves the focus alone. */
  focus:string|null;
  /** More buttons than one, so a phone held sideways puts them next to the picture. */
  tools?:boolean;
  /** Mostly text. */
  reading?:boolean;
};
/** The page of a comic: panels, then the boxed instruction and what can be pressed. */
export function Frame({part,shot,stage,children,status,actions,focus,tools,reading}:FrameProps) {
  const buttons=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    if(focus!==null && !document.querySelector("dialog[open]")) buttons.current?.querySelector("button")?.focus({preventScroll:true});
  },[focus]);
  return <article className={css.comic} data-comic={part} data-tools={tools || undefined} data-reading={reading || undefined}>
    <div ref={stage} className={css.panels} data-shot={shot}>{children}</div>
    <div className={css.dock}>
      <div role="status">{status}</div>
      <div ref={buttons} className={css.actions}>{actions}</div>
    </div>
  </article>;
}

/** Answers to pick from. The ones that were wrong stay marked. */
export const Answers = ({list,missed,onPick}:{list:string[];missed:(i:number)=>boolean;onPick:(i:number)=>void}) => <>{list.map((text,i)=>
  <button key={text} aria-pressed={missed(i)} onClick={()=>onPick(i)}><span aria-hidden="true">{missed(i)?"×":String.fromCharCode(65+i)}</span>{text}</button>)}</>;

type Animate = (selector:string,frames:Keyframe[],duration:number)=>Animation;
/** Plays one move for each new key and then calls done. Without motion it is done at once. */
export function useMoves(stage:RefObject<HTMLElement|null>,key:string|null,play:(animate:Animate)=>Animation,done:()=>void) {
  const {motion}=useSettings();
  const latest=useRef({play,done});
  latest.current={play,done};
  useLayoutEffect(()=>{
    if(key===null) return;
    const finish=()=>latest.current.done();
    if(isCalm()) {finish();return;}
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const group:Animation[]=[];
    const main=latest.current.play((selector,frames,duration)=>{
      const animation=stage.current!.querySelector(selector)!.animate(frames,{duration,fill:"both"});
      group.push(animation);
      return animation;
    });
    main.onfinish=finish;
    const visibility=()=>group.forEach(a=>document.hidden?a.pause():a.play());
    if(document.hidden) visibility();
    document.addEventListener("visibilitychange",visibility);
    media.addEventListener("change",finish);
    return ()=>{
      main.onfinish=null;
      group.forEach(a=>a.cancel());
      document.removeEventListener("visibilitychange",visibility);
      media.removeEventListener("change",finish);
    };
  },[key,motion,stage]);
}
/** Frames for the letter, through these points of the drawing. */
export const along = (...points:[number,number][]) => points.map(([x,y])=>({transform:`translate(${x}px,${y}px)`}));
