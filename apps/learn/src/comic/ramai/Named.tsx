import { type Card, Cards, Night } from "../Cards";
import { Actor } from "../Frame";
import { Drawing, Guard, Phone, Pile } from "../Props";

const ink="var(--ink-strong)", paper="var(--text)", light="var(--accent)";
const till = (x:number) => <g key={x} transform={`translate(${x} 0)`} stroke={ink}>
  <g transform="translate(6 62) scale(.44)"><Guard mood="senang"/></g>
  <path d="M0 146h100v62H0z" fill={paper}/><path d="M12 162h40v30H12z" fill={light}/>
</g>;
const cards:Card[] = [
  { line:"Waktu [request] yang masuk terlalu banyak, sisanya menunggu di [queue].",
    more:"Server-nya **nggak rusak**. Dia mengirim [response] secepat yang dia bisa, lalu lanjut ke berikutnya.",
    art:<>
      <Night says="Sabar, semua dapat giliran!"><Drawing view="0 0 420 200"><g stroke={ink}><Pile x={30} y={42} rows={5} columns={5}/><g transform="translate(258 4) scale(.8)"><Guard/></g></g></Drawing></Night>
      <Actor cat="Dini" mood="Biasa">Oh, giliranku belum sampai.</Actor>
    </> },
  { line:"Lamanya dari request dikirim sampai response datang namanya [latency].",
    more:"Makin panjang queue-nya, makin besar latency-nya. Di HP, **rasanya lemot**.",
    art:<>
      <Night><Drawing view="0 0 420 200"><g stroke={ink}>
        <g transform="translate(0 12)"><Phone><g stroke="none"><circle cx="40" cy="88" r="6"/><circle cx="57" cy="88" r="6" opacity=".5"/><circle cx="74" cy="88" r="6" opacity=".25"/></g></Phone></g>
        <g transform="translate(200 100)"><circle r="50" fill={paper}/><path d="M0 0V-34M0 0 24 14"/><circle r="4"/></g>
        <path d="M112 100h28m120 0h28" stroke={paper} strokeDasharray="2 12" fill="none"/><g transform="translate(296 12) scale(.72)"><Guard/></g>
      </g></Drawing></Night>
      <Actor cat="Dini" mood="Tidur">Zzz… sudah belum?</Actor>
    </> },
  { line:"Banyaknya request yang harus dikerjakan bareng namanya [load].",
    more:"Kalau load-nya kelewat berat, ada request yang **nggak dapat response**. Halamannya jadi kosong, atau muncul tulisan error.",
    art:<>
      <Night says="Be… berat!"><Drawing view="-70 -120 340 366"><g stroke={ink}><Pile x={-24} y={-96} rows={4} columns={7} scale={.94}/><Guard mood="kewalahan"/></g></Drawing></Night>
      <Actor cat="Raka" mood="Kaget">Itu semua yang buka halamanku?!</Actor>
    </> },
  { line:"Queue-nya panjang? Server-nya ditambah. Itu namanya [scaling].",
    more:"Mirip swalayan yang membuka kasir baru. **Tapi nggak persis sama:** satu kasir melayani satu orang, satu server bisa membalas banyak request dalam sedetik.",
    art:<>
      <Night><Drawing view="0 20 400 200">{[10,150,290].map(till)}<path d="M4 212H396" stroke={ink}/></Drawing></Night>
      <Actor cat="Dini" mood="Senang">Kasirnya dibuka semua!</Actor>
    </> },
  { line:"Terus, kenapa nggak dari awal pakai sepuluh server?",
    more:"Karena tiap server **ada biayanya**, walau lagi sepi. Makanya scaling naik waktu ramai, lalu turun lagi waktu sepi.",
    art:<>
      <Night><Drawing view="0 0 400 220"><g stroke={ink}>
        {[0,1,2,3].map(i=><g key={i} transform={`translate(${14+i*96} 36) scale(.44)`} opacity={i?".7":undefined}><Guard mood={i?"tidur":"senang"}/></g>)}
        {[0,1,2,3].map(i=><g key={i}><circle cx={58+i*96} cy="180" r="20" fill={light}/><text x={58+i*96} y="188" textAnchor="middle" stroke="none" fontFamily="var(--display)" fontWeight="700" fontSize="21">Rp</text></g>)}
      </g></Drawing></Night>
      <Actor cat="Raka" mood="Bingung">Sepi begini, tetap bayar?</Actor>
    </> },
];

export const Named = ({onSeen,onNext}:{onSeen?:(at:number)=>void;onNext:()=>void}) => <Cards part="ramai-namanya" cards={cards} onSeen={onSeen} onNext={onNext} next="Coba di kejadian lain"/>;
