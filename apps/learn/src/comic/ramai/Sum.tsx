import { Guard, Pile } from "../Props";
import { type Beat, Recap } from "../Recap";

const ink="var(--ink-strong)";
const row=(moods:("senang"|"tidur")[])=><g stroke={ink}>{moods.map((mood,i)=><g key={i} transform={`translate(${(i%2)*120} ${Math.floor(i/2)*132}) scale(.54)`} opacity={mood==="tidur"?".7":undefined}><Guard mood={mood}/></g>)}</g>;
const beats:Beat[] = [
  { view:"-34 -26 330 246", text:"Halamannya viral. [Request] datang bareng.", art:<Pile x={0} y={0} rows={7} columns={7} scale={.94}/> },
  { view:"-40 -8 280 250", night:true, text:"[Load]-nya berat. Sisanya masuk [queue].", art:<g stroke={ink}><Guard mood="kewalahan"/></g> },
  { view:"-14 -4 260 270", night:true, text:"[Scaling]: server ditambah, queue-nya dibagi.", art:row(["senang","senang","senang","senang"]) },
  { view:"-14 -4 260 270", night:true, text:"Sudah sepi? Dikurangi lagi.", art:row(["senang","tidur","tidur","tidur"]) },
];
export const Sum = (props:{onDone?:()=>void;onNext:()=>void;next:string}) => <Recap part="ramai-kesimpulan" beats={beats} {...props}
  line="Web yang lemot waktu ramai biasanya bukan salah HP-mu. Request-nya lagi di queue server."/>;
