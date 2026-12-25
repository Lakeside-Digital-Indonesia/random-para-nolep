import { useLayoutEffect, useRef } from "react";
import { isCalm, useSettings } from "../lib/settings";
import { usePalette } from "../lib/palette";
import { draw, interpolate, poses, type Cat, type Mood } from "./draw";

export function Portrait({cat,mood,mini=false}:{cat:Cat;mood:Mood;mini?:boolean}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const pose = useRef(poses[mood]);
  const {texture,motion} = useSettings(), colours = usePalette();
  useLayoutEffect(()=>{
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const from = pose.current, target = poses[mood];
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let start:number|undefined, frame=0, hiddenAt=0;
    const render = () => draw(ctx,cat,pose.current,texture,{ink:colours["--comic-ink"],paper:colours["--comic-paper"]},mini);
    const resize = () => {
      const size = Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2));
      if(size && canvas.width !== size) {
        canvas.width=canvas.height=size;
        render();
      }
    };
    const tick = (now:number) => {
      start ??= now;
      const t = (now-start)/480;
      pose.current=interpolate(from,target,t);
      render();
      frame=t<1 ? requestAnimationFrame(tick) : 0;
    };
    const finish = () => {
      cancelAnimationFrame(frame);
      frame=0;
      pose.current=target;
      render();
    };
    const visibility = () => {
      if (!frame) return;
      if (document.hidden) { hiddenAt=performance.now(); cancelAnimationFrame(frame); }
      else {
        if(start !== undefined) start += performance.now()-hiddenAt;
        frame=requestAnimationFrame(tick);
      }
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    if(mini || from===target || isCalm()) pose.current=target;
    else {
      frame=requestAnimationFrame(tick);
      media.addEventListener("change",finish);
      document.addEventListener("visibilitychange",visibility);
    }
    if(canvas.width===Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2))) render();
    else resize();
    return ()=>{
      cancelAnimationFrame(frame);
      observer.disconnect();
      media.removeEventListener("change",finish);
      document.removeEventListener("visibilitychange",visibility);
    };
  },[cat,mood,mini,texture,motion,colours]);
  return <canvas ref={ref} width="1" height="1" aria-hidden={mini} role={mini?undefined:"img"} aria-label={mini?undefined:cat+" · "+mood}/>;
}
