import { type RefObject, useLayoutEffect, useRef } from "react";
import { palette, watchPalette } from "../../lib/palette";
import { isCalm, useSettings } from "../../lib/settings";

/** In this game one guard answers ten requests a second. */
export const PACE = 10;
export const waitOf = (people:number,guards:number) => people/(guards*PACE);
export const spell = (seconds:number) => {
  const whole=Math.round(seconds), minutes=Math.floor(whole/60), rest=whole%60;
  return [minutes?`${minutes} menit`:"",rest || !minutes?`${rest} detik`:""].filter(Boolean).join(" ");
};

/** Where the one with this many people in front stands: columns filled from the right, next to the guards. */
export function placeOf(ahead:number,rows:number,cell:number,width:number) {
  return {x:width-(Math.floor(ahead/rows)+1)*cell,y:(ahead%rows)*cell};
}

/** Everyone in line as one letter each, on one canvas. The last one is Dini. */
export function Crowd({people,guards,phase,clock,onDone}:{people:number;guards:number;phase:"ready"|"running"|"done";clock:RefObject<HTMLElement|null>;onDone:()=>void}) {
  const paper=useRef<HTMLCanvasElement>(null), done=useRef(onDone);
  done.current=onDone;
  const {motion}=useSettings();
  useLayoutEffect(()=>{
    const canvas=paper.current!, pen=canvas.getContext("2d")!;
    const wait=waitOf(people,guards), length=Math.min(5200,900+wait*45);
    let served=phase==="done"?people:0, frame=0, before=0, spent=0;
    const draw=()=>{
      const sharp=Math.min(devicePixelRatio,2), w=canvas.clientWidth, h=canvas.clientHeight;
      if(!w || !h) return;
      const [wide,high]=[Math.round(w*sharp),Math.round(h*sharp)];
      if(canvas.width!==wide || canvas.height!==high) { canvas.width=wide; canvas.height=high; }
      pen.setTransform(sharp,0,0,sharp,0,0);
      pen.clearRect(0,0,w,h);
      const {"--ink-strong":ink,"--signal":letter,"--accent":mine}=palette();
      // As large as still lets everyone in.
      const cell=Math.max(3,Math.min(34,Math.sqrt(w*h/people)*.94)), rows=Math.max(1,Math.floor(h/cell)), top=(h-rows*cell)/2;
      const gap=cell>10?cell*.16:cell*.1, tall=cell*.68;
      for(let i=Math.floor(served);i<people;i++) {
        const last=i===people-1, {x,y}=placeOf(i-Math.floor(served),rows,cell,w), grow=last?Math.max(0,(15-cell)/2):0;
        pen.fillStyle=last?mine:letter;
        pen.fillRect(x+gap-grow,top+y+(cell-tall)/2-grow,cell-gap*2+grow*2,tall+grow*2);
        if(last || cell>9) {
          pen.strokeStyle=ink; pen.lineWidth=last?2.5:Math.max(1,cell/14);
          pen.strokeRect(x+gap-grow,top+y+(cell-tall)/2-grow,cell-gap*2+grow*2,tall+grow*2);
          if(cell>13) { pen.beginPath(); pen.moveTo(x+gap,top+y+(cell-tall)/2); pen.lineTo(x+cell/2,top+y+cell*.55); pen.lineTo(x+cell-gap,top+y+(cell-tall)/2); pen.stroke(); }
        }
      }
      if(clock.current) clock.current.textContent=spell(wait*Math.min(1,served/people));
    };
    const observer=new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    // Outside React, so a new theme does not send everyone back to the start of the line.
    const unwatch=watchPalette(draw), leave=()=>{ observer.disconnect(); unwatch(); };
    if(phase!=="running") return leave;
    const finish=()=>{ cancelAnimationFrame(frame); frame=0; served=people; draw(); done.current(); };
    if(isCalm()) { finish(); return leave; }
    const tick=(now:number)=>{
      if(before) spent+=now-before;
      before=now;
      served=people*Math.min(1,spent/length);
      if(spent>=length) return finish();
      draw();
      frame=requestAnimationFrame(tick);
    };
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const visibility=()=>{ cancelAnimationFrame(frame); before=0; if(!document.hidden) frame=requestAnimationFrame(tick); };
    document.addEventListener("visibilitychange",visibility);
    media.addEventListener("change",finish);
    visibility();
    return ()=>{
      cancelAnimationFrame(frame);
      leave();
      document.removeEventListener("visibilitychange",visibility);
      media.removeEventListener("change",finish);
    };
  },[people,guards,phase,motion,clock]);
  return <canvas ref={paper} width="1" height="1" aria-hidden="true"/>;
}
