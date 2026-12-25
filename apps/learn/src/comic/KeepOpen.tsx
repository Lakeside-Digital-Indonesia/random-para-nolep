import { useRef, useState } from "react";
import type { Mood } from "./draw";
import { Actor, along, Frame, useMoves } from "./Frame";
import { Drawing, Guard, Labels, Laptop, Letter, Page, Phone } from "./Props";
import css from "./Comic.module.css";

const hints=["Lihat komputer di tengah. Lampunya nggak pernah mati.","Titipkan halamannya ke sana, lalu tutup laptop Raka."];

/** Free to try anything. The way out is the computer that never sleeps. */
export function KeepOpen({onSolved,onHint,onNext}:{onSolved?:()=>void;onHint?:()=>void;onNext:()=>void}) {
  const [open,setOpen]=useState(true), [kept,setKept]=useState(false);
  const [asking,ask]=useState(false), [got,setGot]=useState<"page"|"empty"|null>(null);
  const [shown,reveal]=useState(0), [solved,solve]=useState(false);
  const stage=useRef<HTMLDivElement>(null);
  const answered=kept || open;
  useMoves(stage,asking?"ask":null,animate=>{
    const there:[number,number]=kept?[172,112]:[274,212], here:[number,number]=[114,kept?176:212];
    if(kept) animate("[data-guard]",[{transform:"none"},{transform:"none",offset:.42},{transform:"translateY(-12px)",offset:.52},{transform:"none",offset:.64},{transform:"none"}],1650);
    return animate("[data-message]",answered?along(here,there,there,here):along(here,there),answered?1650:1000);
  },()=>{
    ask(false);
    setGot(answered?"page":"empty");
    if(kept && !open) {solve(true);onSolved?.();}
  });
  const change=(set:(value:boolean)=>void,value:boolean)=>{ if(asking) return; setGot(null); set(value); };
  const dini:Mood=got==="page"?"Senang":got==="empty"?"Kaget":"Biasa";
  return <Frame part="tetap-bisa" stage={stage} shot="wide" tools focus={solved?"solved":"start"}
    status={<>
      <p className={css.task}>Laptop Raka harus ditutup, tapi halamannya harus tetap bisa dibuka.</p>
      <p>Cari caranya. Coba-coba saja, nggak ada yang rusak.</p>
      {solved ? <p className={css.right}>✓ Dapat. Laptopnya tidur, tapi komputer satunya tetap menjawab Dini.</p>
        : got==="page" ? <p className={css.hint}>Kebuka, tapi laptopnya masih terbuka. Raka kan mau tidur.</p>
        : got==="empty" ? <p className={css.hint}>× Laptopnya tidur, dan halamannya cuma ada di situ. Nggak ada yang bisa menjawab.</p>
        : hints.slice(0,shown).map(hint=><p key={hint} className={css.hint}>{hint}</p>)}
    </>}
    actions={solved ? <button onClick={onNext}>Lanjut</button> : <>
      <div className={css.pair}>
        <button className={css.tool} aria-disabled={asking} onClick={()=>change(setOpen,!open)}>{open?"Tutup laptop":"Buka laptop"}</button>
        <button className={css.tool} aria-disabled={asking} onClick={()=>change(setKept,!kept)}>{kept?"Ambil titipan":"Titipkan halaman"}</button>
      </div>
      <div className={css.pair} data-main="">
        {shown<hints.length && <button className={css.tool} onClick={()=>{ setGot(null); reveal(shown+1); onHint?.(); }}>{shown?"Colek lagi":"Colek dikit"}</button>}
        <button aria-disabled={asking} onClick={()=>{ if(asking) return; setGot(null); ask(true); }}>{asking?"Lagi jalan…":"Buka halaman Raka"}</button>
      </div>
    </>}>
    <Actor cat="Dini" mood={dini}>{solved?"Kebuka! Ssst…":got==="page"?"Kebuka!":got==="empty"?"Yah, kosong…":asking?"Aku coba, ya!":"Aku mau lihat lagi!"}</Actor>
    <section className={css.devices}>
      <Drawing view="6 0 452 288">
        <path d="M116 212H270" strokeDasharray="2 13" fill="none"/><path d="M112 172 166 116" strokeDasharray="2 13" fill="none"/>
        <g transform="translate(0 118)"><Phone>
          {got==="page" && <Page x={27} y={52}/>}
          {got==="empty" && <path d="M57 62v30m0 16v1" strokeWidth="11"/>}
        </Phone></g>
        <g transform="translate(40 130)"><Laptop open={open}/></g>
        <g transform="translate(152 0) scale(.72)"><Guard mood={solved?"senang":"jaga"} page={kept}/></g>
        {asking && <Letter/>}
      </Drawing>
      <Labels><span>HP Dini</span><span>Komputer lain{kept && <i className="sr"> menyimpan halaman Raka</i>}</span><span>Laptop Raka<i className="sr">{open?" terbuka":" tertutup"}</i></span></Labels>
    </section>
    <Actor cat="Raka" mood={open?"Ngantuk":"Tidur"}>{!open?"Zzz…":got==="page"?"Aku kapan tidurnya?":"Hoaaam… ngantuk."}</Actor>
  </Frame>;
}
