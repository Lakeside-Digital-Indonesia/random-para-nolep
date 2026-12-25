import { useState } from "react";
import { SettingsButton } from "../../Top";
import { names, type Mood } from "../../comic/draw";
import { Portrait } from "../../comic/Portrait";
import css from "./Sheet.module.css";

export function Sheet({exit}:{exit:()=>void}) {
  const [mood,select] = useState<Mood>("Biasa");
  return <main className={css.sheet}>
    <header><button onClick={exit}>← Galeri</button><SettingsButton/></header>
    <article>
      <h1>Raka <span>&amp;</span> Dini</h1>
      <div className={css.panels}>
        {(["Raka","Dini"] as const).map(cat=><section key={cat}>
          <h2>{cat}</h2>
          <Portrait cat={cat} mood={mood}/>
        </section>)}
      </div>
      <div className={css.prompt}>
        <p>Pilih ekspresi Raka dan Dini.</p>
        <output>{mood}</output>
      </div>
      <div className={css.options} role="group" aria-label="Ekspresi">
        {names.map(name=><button key={name} aria-pressed={name===mood} onClick={()=>select(name)}>
          <Portrait cat="Raka" mood={name} mini/>
          <Portrait cat="Dini" mood={name} mini/>
          <span>{name}</span>
        </button>)}
      </div>
    </article>
  </main>;
}
