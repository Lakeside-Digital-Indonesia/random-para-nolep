import { useRef, useState } from "react";
import type { Card } from "../learning/cards";
import { Frame, Moves, Reply, Task } from "../learning/Frame";
import { Made, Parsed } from "../learning/Made";
import { Pane } from "../learning/Pane";
import { TheoryBook, TheoryCard, Try } from "../learning/Theory";
import { useHints } from "../learning/useHints";
import { Amount, Code, Line, Tag } from "../toys/Code";
import { Fit } from "../toys/Fit";
import { Page } from "../toys/Page";
import { Stretch, WIDEST } from "../toys/Stretch";
import { Top } from "../Top";
import editor from "../toys/Editor.module.css";
import css from "./Gallery.module.css";

const card: Card = {
  name: "Judul dan kalimat",
  text: "Tag memberi tahu browser mana judul dan mana kalimat biasa.",
  code: "<h1>Warung Bu Sri</h1>",
  rule: "h1 untuk nama halamannya, p untuk kalimatnya.",
  Demo: () => <Try label="Pilih tag" options={[["h1", "h1"], ["p", "p"]]}>{(tag) => (tag === "h1" ? <h2 className="big">Warung Bu Sri</h2> : <p>Warung Bu Sri</p>)}</Try>,
};
const HINTS = ["Cari tulisan yang menyebut nama tempatnya."];

/** The other ways an exercise can be answered, each in its place on the board. */
function Answer({ way }: { way: string }) {
  const [picked, pick] = useState<number | null>(null), [width, setWidth] = useState(WIDEST), [space, setSpace] = useState(12);
  const [small, setSmall] = useState(true);
  const shop = <><p className="mid">Warung Bu Sri</p><p>Buka tiap hari.</p><p><a href="#/">Lihat menu</a></p></>, moves = <Moves solved={false} next="Lanjut" onNext={() => {}} />;
  if (way === "Pilihan jawaban") return (
    <Frame title="Nama warungnya" solved={false} task={<Task ask="Nama warungnya belum kelihatan seperti judul." todo="Pilih tag yang cocok." />} reply={<Reply tone={picked === 1 ? "wrong" : undefined}>{picked === 1 && <p>Itu untuk kalimat biasa.</p>}</Reply>} moves={moves}>
      <Page address="warung-bu-sri.contoh">{shop}</Page>
      <div className="stack">
        <Code title="halaman.html"><Line>Warung Bu Sri</Line></Code>
        <div className="options paths" role="group" aria-label="Pilih tag">{["h1, untuk judul", "p, untuk kalimat"].map((one, i) => <button type="button" key={one} aria-pressed={picked === i} onClick={() => pick(i)}>{one}</button>)}</div>
      </div>
    </Frame>
  );
  if (way === "Ditarik") return (
    <Frame title="Seberapa lebar" solved={false} task={<Task ask="Halamannya bisa ditarik, angkanya bisa diubah." todo="Tarik pinggir halamannya." />} reply={<Reply><p>Sekarang {width}px.</p></Reply>} moves={moves}>
      <Stretch width={width} onWidth={setWidth}><div style={{ padding: space }}>{shop}</div></Stretch>
      <Code title="gaya.css"><Line><Tag>.kartu</Tag> {"{"} padding: <Amount label="padding kartu" value={space} onChange={setSpace} />; {"}"}</Line></Code>
    </Frame>
  );
  return (
    <Frame title="Ketik sendiri" solved={false} task={<Task ask="Kodenya diketik langsung." todo="Ganti nama warungnya." />} reply={<Reply><ul className="goals two"><li data-done="true">Kodenya utuh</li></ul></Reply>} moves={moves}
      controls={<span className="levels" role="group" aria-label="Ukuran layar">{["HP", "Laptop"].map((one, i) => <button type="button" key={one} aria-pressed={small === !i} onClick={() => setSmall(!i)}>{one}</button>)}</span>}>
      <Page address="warung-bu-sri.contoh"><Fit tall={160}><p style={{ width: small ? 320 : undefined, padding: 12, fontWeight: 700 }}>Warung Bu Sri</p></Fit></Page>
      <section className="files" aria-label="Kode"><div className="tabs"><span>halaman.html</span></div>{/* Without the editor itself: it keeps Tab until Esc is pressed, and lessons test that. */}<Pane className="sheet" label="Isi kode"><div className={editor.editor}><pre>{"<h1>Warung Bu Sri</h1>"}</pre></div></Pane></section>
    </Frame>
  );
}
const ANSWERS = ["Pilihan jawaban", "Ditarik", "Diketik"];

/** One small exercise in every state of the frame. Nothing is written down here. */
export function ExerciseExample({ state }: { state: string }) {
  const left = state === "Masih ada tantangan";
  const [tag, pick] = useState(state === "Salah" ? "p" : state === "Benar" || left ? "h1" : "");
  const book = useRef<HTMLDialogElement>(null), clues = useHints(HINTS);
  const solved = tag === "h1", wrong = tag === "p";
  return (
    <>
      <Top home={false} />
      <div className={css.exercise}><div className="play"><main>
        {ANSWERS.includes(state) ? <Answer way={state} /> : state === "Teori"
          ? <Frame title={card.name} solved
              task={<Task ask="Teori 1 dari 1." todo="Baca, lalu pencet contohnya." />} reply={<Reply />}
              moves={<Moves solved next="Kerjain bareng" onNext={() => {}} />}>
              <TheoryCard card={card} />
            </Frame>
          : <Frame title="Nama warungnya" solved={solved}
              task={<Task ask="Nama warungnya belum kelihatan seperti judul." todo={solved && left ? "Coba tag yang satunya, lalu lihat bedanya." : "Pilih tag untuk nama warungnya."} done={solved && !left} />}
              reply={<Reply tone={solved ? "right" : wrong ? "wrong" : undefined} hints={solved ? [] : clues.open}>{solved ? <p>Sekarang namanya jadi judul halaman.</p> : wrong && <p>Itu untuk kalimat biasa.</p>}</Reply>}
              moves={<Moves solved={solved} next="Lanjut" onNext={() => pick("")} theory={wrong ? () => book.current?.showModal() : undefined}
                hint={!solved && clues.more ? { label: "Colek dikit", open: clues.next } : undefined} />}>
              <Page address="warung-bu-sri.contoh">{state === "Penutup hilang" ? <Parsed html="<h1>Warung Bu Sri<p>Buka tiap hari.</p>" /> : <><Made by={tag || "p"} on={!!tag}>{solved ? <h2 className="big">Warung Bu Sri</h2> : <p>Warung Bu Sri</p>}</Made><p>Buka tiap hari.</p></>}</Page>
              <Code title="halaman.html"><Line hot={!!tag}><span className="choice" role="group" aria-label="Tag untuk nama warungnya">{["h1", "p"].map((one) => <button type="button" key={one} aria-pressed={tag === one} onClick={() => pick(one)}>&lt;{one}&gt;</button>)}</span>Warung Bu Sri</Line><Line><Tag>&lt;p&gt;</Tag>Buka tiap hari.<Tag>&lt;/p&gt;</Tag></Line></Code>
            </Frame>}
      </main></div></div>
      <dialog ref={book} className="guide" aria-label="Teori"><TheoryBook cards={[card]} start={0} onDone={() => book.current?.close()} /></dialog>
    </>
  );
}
