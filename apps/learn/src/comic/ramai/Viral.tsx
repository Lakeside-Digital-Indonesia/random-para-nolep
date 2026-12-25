import { useRef, useState } from "react";
import { tell } from "../../Istilah";
import type { Mood } from "../draw";
import { Actor, along, Answers, Frame, useMoves } from "../Frame";
import { Drawing, Guard, Labels, Letter, Page, Phone, Pile } from "../Props";
import css from "../Comic.module.css";

const prompts = {
  start:"Halaman Raka sekarang tinggal di server. Buka dari HP Dini, dan lihat [request]-nya jalan.",
  sending:"HP Dini mengirim request, server membalas dengan [response].",
  quick:"[Response]-nya langsung sampai. Sekarang bagikan link-nya ke grup.",
  shared:"Semua orang di grup mengirim request bareng. Dini mau lihat lagi.",
  slow:"HP Dini mengirim request lagi ke server yang sama.",
  ask:"Halaman yang sama, HP yang sama. Kenapa sekarang lama?",
  solved:"✓ Betul! Request yang masuk banyak banget, jadi punya Dini harus menunggu giliran.",
};
type Step = keyof typeof prompts;
export type Answer = { label:string; right:boolean; hint:string; /** The plain version, for the notes. */ truth:string };
const answers:Answer[] = [
  {label:"HP Dini jadi lemot", right:false, hint:"HP yang sama tadi cepat. Apa yang berubah sejak itu?", truth:"HP-nya sama dan tadi cepat. Yang bertambah request ke server"},
  {label:"Server-nya lagi membalas request orang lain", right:true, hint:"", truth:""},
  {label:"Halamannya jadi lebih besar", right:false, hint:"Halaman Raka nggak berubah sama sekali.", truth:"Halamannya sama persis. Yang bertambah request dari orang lain"},
];

/** Fast a moment ago. The learner makes it slow, then says why. */
export function Viral({onGuess,onNext}:{onGuess?:(answer:Answer)=>void;onNext:()=>void}) {
  const [step,go]=useState<Step>("start"), [misses,mark]=useState<number[]>([]);
  const stage=useRef<HTMLDivElement>(null);
  const busy=step==="sending" || step==="slow", crowd=step==="shared" || step==="slow" || step==="solved", ask=step==="ask";
  useMoves(stage,busy?step:null,animate=>step==="sending"
    ? animate("[data-message]",along([118,96],[262,96],[262,96],[118,96]),1100)
    // It gets as far as the end of the line.
    : animate("[data-message]",along([112,150],[128,150],[128,150]),1500),
  ()=>go(step==="sending"?"quick":"ask"));
  const wrong=answers[misses.at(-1) ?? -1];
  const dini:Mood=step==="quick" || step==="solved"?"Senang":ask?"Bingung":"Biasa";
  const [text,next]:[string,Step]=step==="start"?["Buka halaman Raka","sending"]:step==="quick"?["Bagikan ke grup","shared"]:["Buka lagi","slow"];
  return <Frame part="kok-lama" stage={stage} shot={ask?"phone":"wide"} focus={busy?null:step}
    status={<><p>{tell(prompts[step])}</p>{ask && wrong && <p className={css.hint}>× {wrong.hint}</p>}</>}
    actions={ask ? <Answers list={answers.map(one=>one.label)} missed={i=>misses.includes(i)} onPick={i=>{
        const answer=answers[i]!;
        onGuess?.(answer);
        if(answer.right) go("solved"); else mark(old=>[...old.filter(v=>v!==i),i]);
      }}/>
      : step==="solved" ? <button onClick={onNext}>Lanjut</button>
      : <button disabled={busy} onClick={()=>go(next)}>{busy?"Mengirim…":text}</button>}>
    <Actor cat="Dini" mood={dini}>{ask?(misses.length?"Hmm…":"Kok lama banget?"):step==="quick"?"Wah, cepat!":step==="solved"?"Oh, lagi antre!":crowd?"Aku mau lihat lagi!":"Aku coba, ya!"}</Actor>
    <section className={css.devices}>
      <Drawing view={ask?"-21 2 158 180":"0 0 420 180"}>
        <Phone>
          {step==="quick" && <Page x={27} y={52}/>}
          {(ask || step==="slow") && <g stroke="none"><circle cx="40" cy="88" r="6"/><circle cx="57" cy="88" r="6" opacity=".5"/><circle cx="74" cy="88" r="6" opacity=".25"/></g>}
        </Phone>
        {!ask && <>
          {!crowd && <path d="M116 96H262" strokeDasharray="2 13" fill="none"/>}
          {crowd && <Pile x={142} y={26} rows={8} columns={7} scale={.56}/>}
          <g transform="translate(296 18) scale(.62)"><Guard mood={crowd?"kewalahan":"senang"} page/></g>
          {busy && <Letter/>}
        </>}
      </Drawing>
      {step==="shared" && <strong className={css.snap}>VIRAL!</strong>}
      <Labels><span>{ask?"HP Dini · masih menunggu":"HP Dini"}</span>{!ask && <span>Server</span>}</Labels>
    </section>
    {!ask && <Actor cat="Raka" mood={step==="solved"?"Kaget":"Senang"}>{step==="solved"?"Seramai itu?!":crowd?"Halamanku viral!":step==="quick"?"Kirim ke grup, ah!":"Sudah kutaruh di server!"}</Actor>}
  </Frame>;
}
