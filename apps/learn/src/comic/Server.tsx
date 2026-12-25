import { type Card, Cards, Night } from "./Cards";
import { Actor } from "./Frame";
import { Drawing, Guard, Labels, Page, Phone } from "./Props";

const told:Card[] = [
  { line:"Komputer yang tadi menjawab Dini namanya [server].",
    more:"Kerjanya cuma dua: **menunggu diminta**, lalu **membalas**. Siang dan malam.",
    art:<>
      <Night says="Aku jaga terus."><Drawing view="-60 -4 320 246"><Guard mood="senang" page/></Drawing></Night>
      <Actor cat="Dini" mood="Senang">Oh, kamu yang tadi membalas!</Actor>
    </> },
  { line:"Dini mengirim [request]. Server membalas dengan [response].",
    more:'Contoh request: "minta halaman Raka". Response-nya: halaman itu sendiri.',
    art:<>
      <Night><Drawing view="0 0 420 200"><g stroke="var(--ink-strong)">
        <g transform="translate(0 12)"><Phone><Page x={27} y={52}/></Phone></g><g transform="translate(296 12) scale(.72)"><Guard mood="senang"/></g>
        <g stroke="var(--text)" fill="none"><path d="M116 74H276m-14-12 14 12-14 12M276 138H116m14-12-14 12 14 12"/></g>
        <g stroke="none" fill="var(--accent)" fontFamily="var(--display)" fontStyle="italic" fontWeight="700" fontSize="25" textAnchor="middle"><text x="196" y="54">REQUEST</text><text x="196" y="172">RESPONSE</text></g>
      </g></Drawing></Night>
      <Actor cat="Dini" mood="Senang">Aku minta, kamu balas!</Actor>
    </> },
  { line:"Server itu kayak warung 24 jam. Kamu datang jam berapa pun, ada yang melayani.",
    more:"**Tapi nggak persis sama.** Barang di warung bisa habis. Halaman nggak, karena yang dikirim ke Dini itu salinannya.",
    art:<>
      <Night><Drawing view="0 0 400 250">
        <path d="M352 22a24 24 0 1 0 22 36a20 20 0 0 1-22-36z" fill="var(--text)" stroke="none"/>
        <path d="M44 86h292v158H44z" fill="var(--panel)" stroke="var(--ink-strong)"/>
        <g transform="translate(124 74) scale(.66)"><Guard mood="senang"/></g>
        {[64,264].map(x=><g key={x} transform={`translate(${x} 122) scale(.72)`} stroke="var(--ink-strong)"><Page x={0} y={0}/></g>)}
        <path d="M34 196h312v50H34z" fill="var(--text)" stroke="var(--ink-strong)"/>
        <path d="M52 48h276l26 44H26z" fill="var(--accent)" stroke="var(--ink-strong)"/>
        {[0,1,2].map(i=><path key={i} d={`M${98+i*92} 48h46l${[-6,2,10][i]} 44h-54z`} fill="var(--text)" stroke="var(--ink-strong)"/>)}
        <rect x="118" y="6" width="144" height="38" stroke="var(--text)" strokeWidth="3"/>
        <text x="190" y="34" textAnchor="middle" fill="var(--accent)" stroke="none" fontFamily="var(--display)" fontStyle="italic" fontWeight="700" fontSize="26">24 JAM</text>
      </Drawing></Night>
      <Actor cat="Dini" mood="Kaget">Malam-malam masih buka?</Actor>
    </> },
  { line:"Hampir semua yang kamu buka di internet itu response dari server: video, chat, game online.",
    more:"Halaman buatanmu nanti juga ditaruh di [hosting], **bukan di laptopmu**.",
    art:<>
      <Night><Drawing view="0 0 400 236">
        <path d="M104 48 152 84M104 184l48-28M296 48l-48 36M296 184l-48-28" stroke="var(--accent)" strokeDasharray="2 12"/>
        <g stroke="var(--ink-strong)">
          <rect x="14" y="16" width="88" height="62" rx="8" fill="var(--text)"/><path d="M48 33v28l24-14z"/>
          <path d="M14 158h88v44H56l-18 18v-18H14z" fill="var(--text)"/><path d="M34 180h1m22 0h1m22 0h1" strokeWidth="9"/>
          <path d="M306 24q46 12 72 0q22 44 8 52q-10 2-20-16h-48q-10 18-20 16q-14-8 8-52z" fill="var(--text)"/><path d="M326 36v16m-8-8h16M358 44h1m9-8h1" strokeWidth="5"/>
          <Page x={312} y={150}/>
          <g transform="translate(130 0) scale(.7)"><Guard mood="senang"/></g>
        </g>
      </Drawing><Labels><span>Video, chat, game, halaman Raka</span></Labels></Night>
      <Actor cat="Raka" mood="Senang">Halamanku juga di hosting!</Actor>
    </> },
];

/** Only now the word, after the thing itself was seen working. */
export const Server = ({onSeen,onNext}:{onSeen?:(at:number)=>void;onNext:()=>void}) => <Cards part="namanya" cards={told} onSeen={onSeen} onNext={onNext} next="Coba di kejadian lain"/>;
