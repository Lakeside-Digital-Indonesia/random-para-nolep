import { useState } from "react";
import { SettingsButton } from "../../Top";
import { Comic as Episode } from "../../comic/Comic";
import { Elsewhere } from "../../comic/Elsewhere";
import { KeepOpen } from "../../comic/KeepOpen";
import { Server } from "../../comic/Server";
import css from "./Preview.module.css";

/** Every part of the lesson, without writing anything down. */
export function Comic({exit}:{exit:()=>void}) {
  const [run,replay] = useState(0), [part,choose] = useState(0);
  const again = () => replay(run+1);
  const parts = [
    <Episode next="Main lagi" onNext={again}/>, <KeepOpen onNext={()=>choose(2)}/>, <Server onNext={()=>choose(3)}/>, <Elsewhere next="Main lagi" onNext={again}/>,
  ];
  return <main>
    <header className={css.preview}><button onClick={exit}>← Galeri</button><h1>Halaman <em>Raka</em></h1>
      <select aria-label="Bagian" value={part} onChange={event=>choose(Number(event.target.value))}>{["Kejadian","Coba sendiri","Namanya","Kejadian lain"].map((name,i)=><option key={name} value={i}>{name}</option>)}</select>
      <SettingsButton/></header>
    <div key={`${part}${run}`}>{parts[part]}</div>
  </main>;
}
