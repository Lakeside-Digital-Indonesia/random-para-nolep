import { useRef, useState } from "react";
import { Actor, along, Answers, Frame, useMoves } from "./Frame";
import { Drawing, Labels, Laptop, Letter, Page, Phone } from "./Props";
import type { Mood } from "./draw";
import css from "./Comic.module.css";

const prompts = {
  start:"Buka halaman buatan Raka dari HP Dini.",
  sending:"HP Dini meminta halaman dari laptop Raka.",
  success:"Halaman terbuka. Sekarang tutup laptop Raka.",
  closing:"Raka menutup laptopnya.",
  closed:"Coba buka lagi halaman yang sama dari HP Dini.",
  retry:"Dini membuka halaman yang sama.",
  ask:"Kenapa kali ini kosong?",
  solved:"✓ Betul! Laptop Raka tidur saat ditutup. Halamannya masih ada, tapi laptopnya nggak bisa membalas HP Dini.",
};
type Step = keyof typeof prompts;
const next = {sending:"success",closing:"closed",retry:"ask"} as const;
type Answer = { label:string; right:true } | { label:string; right:false; hint:string; truth:string };
const choices:Answer[] = [
  {label:"HP Dini rusak", right:false, truth:"HP-nya baik-baik saja. Laptop Raka yang tertutup, jadi nggak ada yang menjawab", hint:"HP yang sama tadi bisa. Apa yang berubah?"},
  {label:"Nggak ada yang menjawab", right:true},
  {label:"Halamannya terhapus", right:false, truth:"Halamannya masih ada, tapi laptop yang menyimpannya lagi tertutup", hint:"Menutup laptop nggak menghapus halaman."},
];

function Devices({step}:{step:Step}) {
  const phone = step==="ask";
  const laptop = step==="closing" || step==="closed";
  const open = step==="start" || step==="sending" || step==="success" || step==="closing";
  const received = step==="success";
  return <section className={css.devices}>
    <Drawing view={phone?"-21 2 158 180":laptop?"220 0 210 180":"0 0 420 180"}>
      {!laptop && <Phone>
        {received && <Page x={27} y={52}/>}
        {phone && <path d="M111 68l16-9m-14 23 20 1m-22 12 16 10" fill="none"/>}
      </Phone>}
      {!phone && <Laptop open={open}/>}
      {!phone && !laptop && <>
        <path d="M111 70H240m-13-11 13 11-13 11" fill="none"/>
        {received && <path d="M240 111H111l13-11m-13 11 13 11" fill="none"/>}
        {(step==="sending" || step==="retry") && <Letter/>}
      </>}
    </Drawing>
    {step==="closed" && <strong className={css.snap}>KLAK!</strong>}
    <Labels>
      {!laptop && <span>{phone?"HP Dini · kosong":"HP Dini"}</span>}
      {!phone && <span>Laptop Raka{step==="closed"?" · tertutup":""}</span>}
    </Labels>
  </section>;
}

type ComicProps = { onGuess?:(answer:Answer)=>void; onNext:()=>void; next:string };

export function Comic({onGuess,onNext,next:nextLabel}:ComicProps) {
  const [step,go]=useState<Step>("start");
  const [misses,mark]=useState<number[]>([]);
  const stage=useRef<HTMLDivElement>(null);
  const busy=step in next;
  const close=step==="closing" || step==="closed";
  const ask=step==="ask", solved=step==="solved";
  const dini:Mood=solved || step==="success"?"Senang":ask?(misses.length?"Bingung":"Kaget"):"Biasa";
  const raka:Mood=step==="start" || solved?"Senang":close || step==="retry"?"Tidur":"Biasa";
  useMoves(stage,busy?step:null,animate=>{
    if(step!=="closing") return step==="sending"
      ? animate("[data-message]",along([115,70],[238,70],[238,111],[115,111]),1650)
      : animate("[data-message]",along([115,70],[238,70]),850);
    animate("[data-camera]",[{transform:"scale(.64)"},{transform:"scale(1)",offset:.42},{transform:"scale(1)"}],950);
    return animate("[data-lid]",[
      {transform:"scaleY(1)",offset:.35,easing:"ease-in"},
      {transform:"scaleY(.09)",offset:.82},{transform:"scaleY(.09)"}],950);
  },()=>go(next[step as keyof typeof next]));
  const wrong=choices[misses.at(-1) ?? -1];
  const action=step==="start"?"Buka halaman Raka":step==="success"?"Tutup laptop Raka":step==="closed"?"Buka lagi":nextLabel;
  return <Frame part="penjawab" stage={stage} shot={ask?"phone":close?"laptop":"wide"} focus={busy?null:step}
    status={<>
      <p>{prompts[step]}</p>
      {ask && wrong && !wrong.right && <p className={css.hint}>× {wrong.hint}</p>}
    </>}
    actions={ask ? <Answers list={choices.map(one=>one.label)} missed={i=>misses.includes(i)} onPick={i=>{
        const answer=choices[i]!;
        onGuess?.(answer);
        if(answer.right) go("solved");
        else mark(old=>[...old.filter(v=>v!==i),i]);
      }}/> : <button disabled={busy} onClick={()=>{
        if(solved) return onNext();
        go(step==="start"?"sending":step==="success"?"closing":"retry");
      }}>{busy?(close?"Menutup…":"Mengirim…"):action}</button>}>
    {!close && <Actor key="dini" cat="Dini" mood={dini}>{ask?(misses.length?"Hmm…":"Lho, kosong?!"):step==="success"?"Wah, kebuka!":solved?"Oh, pantes!":"Aku coba, ya!"}</Actor>}
    <Devices step={step}/>
    {!ask && <Actor key="raka" cat="Raka" mood={raka}>{step==="start"?"Cek halaman baruku!":step==="success"?"Aku tidur dulu.":solved?"Laptopku ikut tidur!":raka==="Tidur"?"Zzz…":"Coba lihat!"}</Actor>}
  </Frame>;
}
