import { type Case, Cases, type Guess, Unknown } from "../Cases";
import { Guard, Phone, Pile } from "../Props";

const Clock = ({x,hour}:{x:number;hour:number}) => <g transform={`translate(${x} 90)`}><circle r="46" fill="var(--text)"/><path d="M0 0V-32" /><path d="M0 0V-20" transform={`rotate(${hour*30})`} strokeWidth="8"/><circle r="4"/></g>;
const Pad = ({x,y}:{x:number;y:number}) => <g transform={`translate(${x} ${y}) scale(.72)`}><path d="M-36-24q36 10 72 0q22 40 8 48q-10 2-20-16h-48q-10 18-20 16q-14-8 8-48z" fill="var(--accent)"/><path d="M-18-12v16m-8-8h16M14-4h1m9-8h1" strokeWidth="6"/></g>;
const cases:Case[] = [
  { id:"tiket", ask:"Tiket konser dijual jam 10. Pas jam 10 kamu kirim [request], tapi [response]-nya lama banget.", todo:"Apa yang terjadi di server-nya?", cat:"Dini", first:"Kaget", says:["Keburu habis!","Hmm, kemarin lancar…","Semua datang jam 10!"], labels:["Jam 10","Server tiket"],
    art:right=><>
      <Clock x={62} hour={10}/>
      {right ? <><Pile x={138} y={30} rows={6} columns={5} scale={.7}/><g transform="translate(298 14) scale(.62)"><Guard mood="kewalahan"/></g></> : <Unknown x={280}/>}
    </>,
    choices:[
      { text:"Semua orang mengirim request di waktu yang sama", right:true, why:"Betul. Jam 9 server-nya santai. Jam 10 semua datang bareng, jadi masuk [queue]." },
      { text:"Server-nya sudah tua", why:"Kemarin server yang sama lancar. Yang beda hari ini jumlah orangnya.", truth:"Server-nya sama dengan kemarin. Yang beda banyaknya orang yang datang bareng" }] },
  { id:"ulang", ask:"Pengumuman kelulusan belum kebuka. Kamu pencet [refresh] terus-terusan.", todo:"Apa akibatnya buat [queue]-nya?", cat:"Raka", first:"Bingung", says:["Ayo dong, kebuka!","Kok malah tambah lama?","Oke, kutunggu dulu."], labels:["HP-mu","Queue"],
    art:right=><>
      <Phone><path d="M80 88a24 24 0 1 1-8-18" fill="none" strokeWidth="7"/><path d="M76 52v20H56z" strokeWidth="3"/></Phone>
      <path d="M116 90h34m-12-11 12 11-12 11" fill="none"/>
      {right ? <Pile x={186} y={26} rows={6} columns={7} scale={.76}/> : <Unknown x={284}/>}
    </>,
    choices:[
      { text:"Aku jadi dilayani duluan", why:"Server nggak tahu kamu buru-buru. Tiap pencet, HP-mu mengirim request baru.", truth:"Tiap refresh mengirim request baru, jadi queue-nya tambah panjang" },
      { text:"Queue-nya makin panjang", right:true, why:"Betul. Satu orang jadi mengirim banyak request. Menunggu sebentar malah membantu semuanya." }] },
  { id:"rilis", ask:"Game baru rilis. Hari pertama susah masuk, seminggu kemudian lancar. HP-mu masih sama.", todo:"Kenapa sekarang lancar?", cat:"Dini", first:"Senang", says:["Akhirnya bisa main!","Hmm, HP-ku kan sama…","Queue-nya sudah pendek!"], labels:["Hari pertama","Seminggu kemudian"],
    art:right=><>
      <Pad x={62} y={36}/><Pile x={28} y={78} rows={3} columns={4} scale={.76}/>
      <path d="M176 92h54m-14-12 14 12-14 12" fill="none"/>
      <Pad x={right?296:330} y={36}/>{right ? <><g transform="translate(280 78) scale(.76)"><Pile x={0} y={34} rows={1} columns={1}/></g><g transform="translate(314 66) scale(.44)"><Guard mood="senang"/></g></> : <g transform="translate(224 64) scale(.62)"><Unknown x={170}/></g>}
    </>,
    choices:[
      { text:"HP-ku jadi lebih kencang", why:"HP-mu masih sama. Yang berubah ada di sisi server.", truth:"HP-nya sama. Yang masuk bareng berkurang, atau server-nya ditambah" },
      { text:"Yang masuk bareng berkurang, atau server-nya ditambah", right:true, why:"Betul. [Load]-nya turun atau server-nya bertambah, jadi [latency]-nya kecil lagi." }] },
];

export const Busy = (props:{onGuess?:(guess:Guess)=>void;onSolved?:()=>void;onNext:()=>void;next:string}) => <Cases part="ramai-kejadian-lain" cases={cases} {...props}/>;
