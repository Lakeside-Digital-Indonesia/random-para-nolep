import { useState } from "react";
import { Istilah } from "../Istilah";
import { journal } from "../lib/journal";
import { Amount, Code, Line, Tag } from "../toys/Code";
import { Drag, Grip } from "../toys/Drag";
import { Page } from "../toys/Page";
import { Recall } from "./Ingat";
import { Walk } from "./Langkah";
import { Scene, type SceneProps } from "./Scene";
import { spaceQuestions, spaceTurns, spaceView } from "./teori-jarak";
import shop from "./warung.module.css";

const LESSON = "jarak";
export const MENU = [["Nasi uduk", "Rp12.000"], ["Es teh", "Rp4.000"], ["Gorengan", "Rp2.000"]] as const;

/** Inside or outside? Either answer is really applied, so the wrong one teaches too. */
export function InsideOrOutside(props: SceneProps) {
  const [side, setSide] = useState<"padding" | "margin" | null>(null);
  const solved = side === "padding";
  const pick = (next: "padding" | "margin") => {
    if (solved) return;
    setSide(next);
    journal.add({ lesson: LESSON, scene: "dalam-luar", kind: "guess", ok: next === "padding", ...(next === "padding" ? {} : { thought: "Jarak di luar bikin tulisan nggak nempel ke tepi", truth: "Jarak di luar cuma menjauhkan kartunya" }) });
  };
  return (
    <Scene {...props} miss={side === "margin"} id="dalam-luar" title="Tulisannya kejepit" ask="Tulisan di kartu ini nempel ke tepi." todo="Pilih tempat menambah jaraknya: di dalam atau di luar kartu." solved={solved}
      say={side && (solved ? <p><b>Pas.</b> Jarak antara isi dan tepi kotaknya sendiri namanya <b>padding</b>.</p> : <p>Kartunya menjauh dari pinggir halaman, tapi tulisannya <b>tetap kejepit</b>. Yang tadi itu jarak di luar.</p>)}>
      <Page address="warung-bu-sri.contoh">
        <div className={shop.card} style={{ [side ?? "padding"]: side ? 24 : 0 }} data-side={side ?? ""}><strong>Nasi uduk</strong><span>Rp12.000</span></div>
      </Page>
      <div className="options" role="group" aria-label="Pilih letak jaraknya">
        {([["padding", "Di dalam kartu", "antara tulisan dan tepi"], ["margin", "Di luar kartu", "antara kartu dan sekitarnya"]] as const).map(([id, name, note], i) => (
          <button type="button" key={id} aria-pressed={side === id} onClick={() => pick(id)}><b>{i + 1}</b><span>{name}<small>{note}</small></span></button>
        ))}
      </div>
    </Scene>
  );
}

/** Pull the distances on the page and watch the numbers follow, or the other way round. */
export function PullApart(props: SceneProps) {
  const [padding, setPadding] = useState(0);
  const [gap, setGap] = useState(0);
  const [touched, setTouched] = useState<"padding" | "gap" | null>(null);
  const change = (which: "padding" | "gap") => (value: number) => {
    setTouched(which);
    (which === "padding" ? setPadding : setGap)(value);
  };
  const goals: [string, boolean][] = [["Tulisannya nggak nempel tepi", padding >= 12 && padding <= 36], ["Antar kartu ada napas", gap >= 8 && gap <= 36]];
  const solved = goals.every(([, done]) => done);
  const wide = padding > 36 || gap > 36;
  return (
    <Scene {...props} id="tarik-jarak" title="Tarik sampai lega" ask="Kartunya dempet semua. Angka di kode ikut berubah waktu jaraknya ditarik." todo={<>Seret pegangan <Grip>cyan</Grip> dan <Grip tone="pink">pink</Grip> sampai kartunya lega.</>} solved={solved}
      say={<>
        <ul className="goals">{goals.map(([goal, done]) => <li key={goal} data-done={done}>{goal}</li>)}</ul>
        {wide && <p>Kelebaran. Di HP, orang harus scroll jauh cuma buat lihat tiga menu.</p>}
        {solved && <p><b>padding</b> itu jarak di dalam kotak. <b>gap</b> itu jarak antar kotak yang berjajar. Ini aturan <Istilah word="CSS" />.</p>}
      </>}
      hints={["Pegangan cyan ditarik ke kanan, yang pink ditarik ke bawah.", "Coba sekitar 16 untuk dua-duanya."]}>
      <Page address="warung-bu-sri.contoh">
        <div className={`${shop.menu} ${shop.pulled}`} style={{ gap }}>
          {MENU.map(([name, price], i) => (
            <div className={shop.card} key={name} style={{ padding }}>
              <i className={shop.pad} style={{ borderWidth: padding }} aria-hidden="true" />
              <strong>{name}</strong><span>{price}</span>
              {i === 0 && <Drag at={padding - 48} label="Jarak di dalam kartu, padding" of="pad" axis="x" value={padding} min={0} max={56} onChange={change("padding")} />}
              {i > 0 && <i className={shop.gap} style={{ height: gap, top: -gap - 2 }} aria-hidden="true" />}
              {i === 1 && <Drag label="Jarak antar kartu, gap" of="gap" axis="y" value={gap} min={0} max={56} onChange={change("gap")} />}
            </div>
          ))}
        </div>
      </Page>
      <Code title="gaya.css">
        <Line><Tag>.menu</Tag> {"{"}</Line>
        <Line indent={1} hot={touched === "gap"}>gap: <Amount label="gap" value={gap} max={56} onChange={change("gap")} />;</Line>
        <Line>{"}"}</Line>
        <Line><Tag>.kartu</Tag> {"{"}</Line>
        <Line indent={1} hot={touched === "padding"}>padding: <Amount label="padding" value={padding} max={56} onChange={change("padding")} />;</Line>
        <Line>{"}"}</Line>
      </Code>
    </Scene>
  );
}

export const SpaceTogether = (props: SceneProps) => (
  <Walk {...props} turns={spaceTurns} view={spaceView} done={<p><b>Tanya dulu, yang sempit sebelah mana?</b> Di dalam kotak, di luarnya, atau di antara kotak.</p>} />
);
export const SpaceRecall = (props: SceneProps) => <Recall {...props} asked={spaceQuestions} />;
