import type { ReactNode } from "react";
import css from "./Comic.module.css";

/** The things in the story. Each is drawn here once, so a laptop looks the same in every part. */
export const Drawing = ({view,children}:{view:string;children:ReactNode}) => (
  <div className={css.camera} data-camera="">
    <svg viewBox={view} aria-hidden="true" stroke="currentColor" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <g fill="var(--ink-strong)">{children}</g>
    </svg>
  </div>
);
export const Labels = ({children}:{children:ReactNode}) => <div className={css.labels}>{children}</div>;

/** Raka's page, 60 by 72. */
export const Page = ({x,y}:{x:number;y:number}) => <g transform={`translate(${x} ${y})`} fill="var(--text)">
  <rect width="60" height="72" strokeWidth="3"/>
  <path d="M8 9h44v33H8z" fill="var(--accent)" stroke="none"/>
  <circle cx="41" cy="18" r="5" fill="currentColor" stroke="none"/>
  <path d="M8 42 24 19 35 34 42 28 52 42Z" fill="currentColor" stroke="none"/>
  <path d="M8 51h44M8 61h28" strokeWidth="4"/>
</g>;
/** What is on the screen goes in as children. A dead phone has a dark one. */
export const Phone = ({dead,children}:{dead?:boolean;children?:ReactNode}) => <>
  <rect x="14" y="14" width="86" height="151" rx="13"/>
  <rect x="20" y="20" width="74" height="138" rx="9" fill={dead?"var(--panel)":"var(--text)"}/>
  <path d="M41 25h32M45 150h24"/>
  {children}
</>;
export const Laptop = ({open}:{open:boolean}) => <>
  {open ? <g data-lid="">
    <rect x="256" y="33" width="144" height="104" rx="5"/>
    <path d="M264 41h128v88H264z" fill="var(--accent)"/>
    <Page x={298} y={49}/>
  </g> : <rect x="252" y="125" width="152" height="12" rx="4"/>}
  <path d="M238 138h178l-10 13H249z" fill="var(--text)"/>
  <path d="M312 141h29"/>
</>;
const Envelope = () => <><path d="M-18-12h36v24h-36z" fill="var(--signal)"/><path d="M-18-12 0 2 18-12" fill="none"/></>;
export const Letter = () => <g data-message="" strokeWidth="3"><Envelope/></g>;
/** Letters waiting in rows, the first ones nearest to the right. */
export const Pile = ({x,y,rows,columns,scale=1}:{x:number;y:number;rows:number;columns:number;scale?:number}) => <g transform={`translate(${x} ${y}) scale(${scale})`} strokeWidth="3">
  {Array.from({length:rows*columns},(_,i)=>{ const row=i%rows, column=Math.floor(i/rows); return <g key={i} transform={`translate(${column*41+(row%2)*9} ${row*31}) rotate(${(i*7)%11-5})`}><Envelope/></g>; })}
</g>;

/**
 * The computer that never sleeps, 200 by 240. It wears a guard's cap and keeps its eyes open.
 * Only when it is being repaired are they shut.
 */
export function Guard({mood="jaga",page}:{mood?:"jaga"|"senang"|"istirahat"|"kewalahan"|"tidur";page?:boolean}) {
  const ink="var(--ink-strong)", paper="var(--text)", light="var(--accent)", broken=mood==="istirahat", resting=broken || mood==="tidur", busy=mood==="kewalahan";
  return <g data-guard="" stroke={ink}>
    <path d="M36 74 L30 22 Q32 14 41 18 L78 46Z M164 74 L170 22 Q168 14 159 18 L122 46Z" fill={paper}/>
    <path d="M44 50 L42 34 58 44Z M156 50 L158 34 142 44Z" fill={ink} strokeWidth="2"/>
    <path d="M58 226h22v10H58z M120 226h22v10h-22z"/>
    <rect x="28" y="48" width="144" height="180" rx="14" fill={paper}/>
    <rect x="40" y="66" width="120" height="70" rx="10"/>
    {resting ? <path d="M58 100q12 10 24 0M118 100q12 10 24 0" fill="none" stroke={light}/> : <>
      <ellipse cx="70" cy="98" rx="17" ry={mood==="senang"?20:18} fill={light} stroke="none"/>
      <ellipse cx="130" cy="98" rx="17" ry={mood==="senang"?20:18} fill={light} stroke="none"/>
      {busy ? <><circle cx="70" cy="98" r="4" stroke="none"/><circle cx="130" cy="98" r="4" stroke="none"/></> : <>
        <ellipse cx="72" cy="99" rx="8" ry="11" stroke="none"/><ellipse cx="128" cy="99" rx="8" ry="11" stroke="none"/>
        <path d="M67 91h7v7h-7zM123 91h7v7h-7z" fill={paper} stroke="none"/>
      </>}
    </>}
    {mood==="senang" ? <path d="M90 116q10 14 20 0z" fill={paper} stroke={light} strokeWidth="3"/> : busy ? <path d="M84 122l8-6 8 6 8-6 8 6" fill="none" stroke={light} strokeWidth="4"/> : <path d="M92 120q8 5 16 0" fill="none" stroke={light} strokeWidth="4"/>}
    {busy && <path d="M12 74q-12 18 0 24q12-6 0-24zM188 52q-12 18 0 24q12-6 0-24zM190 104q-9 14 0 19q9-5 0-19z" fill={light} strokeWidth="3"/>}
    {[150,175,200].map((y,i)=><g key={y}>
      <rect x="40" y={y} width="120" height="17" rx="4"/>
      <circle cx="52" cy={y+8.5} r="4" fill={busy || (broken&&i<2)?"var(--signal)":light} stroke="none"/>
      <path d={`M70 ${y+8.5}h${[76,52,64][i]}`} stroke={paper} strokeWidth="3"/>
    </g>)}
    <path d="M44 52 Q46 12 100 10 Q154 12 156 52 Q100 34 44 52Z"/>
    <path d="M34 56 Q100 28 166 56 Q100 50 34 56Z"/>
    <path d="M103 16 L90 31 99 31 95 43 110 27 101 27Z" fill={light} stroke="none"/>
    {page && <g transform="translate(132 130) rotate(8)"><Page x={0} y={0}/><path d="M-10 40q-6-14 8-14q14 2 8 16q-8 8-16-2z" fill={paper} strokeWidth="4"/></g>}
    {broken && <Wrench x={150} y={118}/>}
  </g>;
}
export const Wrench = ({x,y}:{x:number;y:number}) => <path transform={`translate(${x} ${y}) rotate(32)`} strokeWidth="4" fill="var(--signal)" d="M-6 14V70Q0 78 6 70V14Q18 8 17 -6Q16 -14 10 -18V-4L0 2-10 -4V-18Q-16 -14 -17 -6Q-18 8 -6 14Z"/>;
export const Cross = ({x,y}:{x:number;y:number}) => <path d={`M${x-12} ${y-12}l24 24m0-24-24 24`} stroke="var(--signal)" strokeWidth="9"/>;
