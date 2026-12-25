import { type Case, Cases, type Guess, Unknown } from "./Cases";
import { Cross, Guard, Phone, Wrench } from "./Props";

const cases:Case[] = [
  { id:"video", ask:"HP-mu mati. Tapi temanmu masih bisa menonton video yang kamu [upload] kemarin.", todo:"Siapa yang membalas [request] temanmu?", cat:"Dini", first:"Senang", says:["Videomu lucu!","Hmm, dari mana, ya?","Oh, dari server!"], labels:["HP-mu · mati","HP teman"],
    art:right=><>
      <Phone dead><g stroke="var(--text)" fill="none"><rect x="36" y="74" width="38" height="22" rx="3"/><path d="M80 82v6M44 82v6" stroke="var(--signal)"/></g></Phone>
      {right ? <><g transform="translate(146 12) scale(.62)"><Guard mood="senang"/></g><path d="M264 90h42m-12-11 12 11-12 11" fill="none"/></> : <Unknown x={210}/>}
      <g transform="translate(306 0)"><Phone><rect x="26" y="58" width="62" height="54" fill="var(--accent)"/><path d="M48 71v28l22-14z"/></Phone></g>
    </>,
    choices:[
      { text:"HP-ku, walau lagi mati", why:"HP yang mati nggak bisa mengirim [response], sama seperti laptop Raka.", truth:"HP yang mati nggak bisa mengirim response. Videonya sudah ada di server" },
      { text:"Server tempat video itu disimpan", right:true, why:"Betul. Waktu kamu upload, videonya disalin ke server. [Response]-nya datang dari sana." }] },
  { id:"kalkulator", ask:"Internet di rumahmu mati. Kalkulator di HP tetap bisa dipakai.", todo:"Kenapa kalkulatornya masih jalan?", cat:"Dini", first:"Bingung", says:["Kok masih bisa?","Hmm…","HP-ku pintar sendiri!"], labels:["Internet · mati","HP-mu"],
    art:right=><>
      <g fill="none" strokeWidth="11"><path d="M34 76q56-52 112 0M58 102q32-30 64 0"/></g><circle cx="90" cy="128" r="9"/><Cross x={138} y={132}/>
      <g transform="translate(214 0)"><Phone><rect x="28" y="38" width="58" height="24" fill="var(--accent)"/>{[74,94,114].flatMap(y=>[28,49,70].map(x=><rect key={`${x}${y}`} x={x} y={y} width="16" height="14" strokeWidth="2"/>))}<path d="M36 50h10m6-5v10m8-7h14m-14 5h14" strokeWidth="3"/></Phone>
        {right && <path d="M118 58l18-12m-14 36h24m-28 24 18 12" fill="none"/>}</g>
    </>,
    choices:[
      { text:"Server kalkulatornya masih nyala", why:"Internetnya mati, jadi HP-mu nggak bisa mengirim request ke server mana pun.", truth:"Tanpa internet HP nggak bisa mengirim request. Kalkulator menghitung sendiri di HP" },
      { text:"Dia nggak perlu mengirim request", right:true, why:"Betul. Nggak semua butuh server. Kalkulator menghitung sendiri di dalam HP-mu." }] },
  { id:"game", ask:'Kamu mau main game online, tapi muncul tulisan "server lagi diperbaiki".', todo:"Kenapa kamu nggak bisa masuk?", cat:"Raka", first:"Kaget", says:["Yah, nggak bisa masuk!","HP-nya kenapa, ya?","Oh, dia lagi istirahat."], labels:["Server lagi diperbaiki"],
    art:right=><>
      <g transform="translate(28 0)"><Phone><Wrench x={64} y={66}/></Phone></g>
      {right ? <><path d="M146 90h52m-14-12 14 12-14 12" fill="none"/><Cross x={222} y={90}/><g transform="translate(258 12) scale(.64)"><Guard mood="istirahat"/></g></> : <Unknown x={280}/>}
    </>,
    choices:[
      { text:"Server-nya lagi berhenti mengirim response", right:true, why:"Betul. HP-mu baik-baik saja. Request-mu sampai, tapi belum ada yang membalas." },
      { text:"HP-ku yang harus diperbaiki", why:"Tulisannya bilang server. Server itu komputer di sana, bukan HP-mu.", truth:"Yang diperbaiki server game-nya, bukan HP-mu" }] },
];

export const Elsewhere = (props:{onGuess?:(guess:Guess)=>void;onSolved?:()=>void;onNext:()=>void;next:string}) => <Cases part="kejadian-lain" cases={cases} {...props}/>;
