import { type ReactNode, type RefObject, useLayoutEffect, useRef } from "react";
import { isCalm, useSettings } from "../lib/settings";
import { Portrait } from "./Portrait";
import type { Cat, Mood } from "./draw";
import { type Feedback, Mark, Tag } from "./Feedback";
import tones from "./Feedback.module.css";
import css from "./Comic.module.css";

/** With feedback, its mark stands large behind the cat. */
export function Actor({cat,mood,feedback,children}:{cat:Cat;mood:Mood;feedback?:Feedback;children:ReactNode}) {
  return <section className={cat==="Dini"?css.dini:css.raka} data-mood={mood}>
    {feedback && <Mark of={feedback} className={css.behind}/>}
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
  /** Counts what was pressed, for a page where a press can leave the task as it is, such as a switch. */
  turn?:number;
  /** Colours the page and names what the last press was. Leave it out while the learner is free to try. */
  feedback?:Feedback;
  /** Which of the challenges this is. It sits in the edge of the box, because it is not part of the sentence. */
  count?:string;
  /** More buttons than one, so a phone held sideways puts them next to the picture. */
  tools?:boolean;
  /** Opens the screen before this one. Leave it out when there is none. */
  back?:() => void;
  /** Mostly text. */
  reading?:boolean;
};
/** The page of a comic: panels, then the boxed instruction and what can be pressed. */
export function Frame({part,shot,stage,children,status,actions,focus,turn,feedback,count,tools,back,reading}:FrameProps) {
  const buttons=useRef<HTMLDivElement>(null), page=useRef<HTMLElement>(null);
  useLayoutEffect(()=>{
    if(focus!==null && !document.querySelector("dialog[open]")) buttons.current?.querySelector("button")?.focus({preventScroll:true});
  },[focus]);
  // The same words can come back with other buttons. The one that was pressed is gone then, and the focus with it.
  useLayoutEffect(()=>{
    if(focus!==null && document.activeElement===document.body && !document.querySelector("dialog[open]")) buttons.current?.querySelector("button")?.focus({preventScroll:true});
  },[focus,turn]);
  // The browser moves the panels when the feedback changes. A second wrong answer in a row changes nothing, so start it again.
  useLayoutEffect(()=>{
    const panels=page.current!.firstElementChild as HTMLElement;
    panels.style.animation="none";
    void panels.offsetWidth;
    panels.style.animation="";
  },[focus,turn]);
  return <article ref={page} className={`${css.comic} ${tones.tones}`} data-comic={part} data-feedback={feedback} data-tools={tools || undefined} data-reading={reading || undefined} data-back={back || count ? true : undefined}>
    <div ref={stage} className={css.panels} data-shot={shot}>{children}</div>
    <div className={css.dock}>
      <div role="status">{(count || feedback) && <><span className={css.edge}>{count && <b>{count}</b>}{feedback && <Tag key={turn ?? focus} of={feedback}/>}</span>{" "}</>}{status}
        {back && <button type="button" className={css.back} aria-label="Tadi, lihat layar sebelumnya" onClick={back}><span>‹ Tadi</span></button>}</div>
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
