import { Guard, Laptop, Letter, Page, Phone } from "./Props";
import { type Beat, Recap } from "./Recap";

const ink="var(--ink-strong)";
const beats:Beat[] = [
  { view:"0 0 230 180", text:"HP Dini mengirim [request].", art:<><Phone/><path d="M112 90h34" fill="none" strokeDasharray="2 12"/><g transform="translate(182 90) scale(1.5)"><Letter/></g></> },
  { view:"-30 -4 260 246", night:true, text:"Server selalu bangun dan menerimanya.", art:<g stroke={ink}><Guard mood="senang" page/></g> },
  { view:"0 0 230 180", text:"Halamannya dikirim balik. Itu [response].", art:<><Phone><Page x={27} y={52}/></Phone><path d="M200 90h-76m13-12-13 12 13 12" fill="none"/></> },
  { view:"228 10 200 160", night:true, text:"Raka boleh tidur. Server yang jaga.", art:<g stroke={ink}><Laptop open={false}/><text x="285" y="98" fontSize="42" stroke="none" fontWeight="bold" fill="var(--text)" transform="rotate(-14 285 98)">Z z z</text></g> },
];
export const Told = (props:{onDone?:()=>void;onNext:()=>void;next:string}) => <Recap part="kesimpulan" beats={beats} {...props}
  line="Server itu komputer yang selalu siap menerima request dan mengirim response."/>;
