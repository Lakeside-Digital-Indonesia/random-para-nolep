import { at } from "../toys/at";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { journal } from "../lib/journal";
import { isCalm } from "../lib/settings";
import { Code, Line, Tag } from "../toys/Code";
import { Grip } from "../toys/Drag";
import { NARROWEST, Stretch, WIDEST } from "../toys/Stretch";
import { Recall } from "./Ingat";
import { TypeIt } from "./Ketik";
import { Walk } from "./Langkah";
import { screenQuestions, screenTurns, screenView } from "./teori-layar";
import css from "./layar.module.css";
import { Scene, type SceneProps } from "./Scene";

const LESSON = "layar";
type Part = "judul" | "spanduk" | "cerita";
const FITS: Record<Part, string> = { judul: "Judulnya turun baris, jadi tetap muat", spanduk: "", cerita: "Ceritanya ikut menyempit, jadi tetap muat" };

/** Pull the screen smaller until something sticks out, then point at it. */
export function FindTheWide(props: SceneProps) {
  const [width, setWidth] = useState(WIDEST);
  const [picked, setPicked] = useState<Part | null>(null);
  const out = width < 500, solved = picked === "spanduk";
  const pick = (part: Part) => {
    if (solved || !out) return;
    setPicked(part);
    journal.add({ lesson: LESSON, scene: "cari-pelakunya", kind: "guess", ok: part === "spanduk", ...(part === "spanduk" ? {} : { thought: `Yang bikin melebar itu ${part}nya`, truth: FITS[part] }) });
  };
  const part = (id: Part, className: string, content: ReactNode) => <button type="button" className={className} aria-pressed={picked === id} disabled={!out && !solved} onClick={() => pick(id)}>{content}</button>;
  return (
    <Scene {...props} miss={!!picked && !solved} id="cari-pelakunya" title="Di HP teman berantakan" solved={solved}
      ask="Di laptop rapi, tapi di HP harus digeser ke samping." step={String(out)}
      todo={out ? "Pencet bagian yang keluar dari layar." : <>Tarik <Grip>pegangan cyan</Grip> ke kiri sampai layarnya sekecil HP.</>}
      say={!out ? (width < WIDEST && <p>Masih muat semua. Tarik lebih kecil lagi.</p>) : solved
        ? <p><b>Ketangkap.</b> Lebarnya dipatok 460px, jadi dia nggak peduli layarnya sekecil apa.</p>
        : picked ? <p>{FITS[picked]}. Cari yang <b>keluar dari layar</b>.</p> : <p>Nah, ketahuan. Ada yang nggak ikut mengecil.</p>}
      hints={["Pegangannya ada di pinggir kanan halaman.", "Biang keroknya nggak ikut mengecil waktu layarnya ditarik."]}>
      <Stretch width={width} onWidth={setWidth}>
        <div className={css.blocks}>
          {part("judul", css.big!, "Warung Bu Sri buka tiap hari")}
          {part("spanduk", `${css.banner} ${css.fixed}`, "Jumat gratis es teh")}
          {part("cerita", "", "Nasi uduk, gorengan, dan kopi dari jam 6 pagi.")}
        </div>
      </Stretch>
      <Code title="gaya.css">
        <Line hot={solved}><Tag>.spanduk</Tag> {"{"} width: 460px; {"}"}</Line>
        <Line><Tag>h1</Tag> {"{"} font-weight: bold; {"}"}</Line>
      </Code>
    </Scene>
  );
}

const WIDTHS = [
  { css: "320px", name: "Sekecil HP", end: WIDEST, truth: "Di HP pas, tapi di laptop jadi kecil dan sisanya kosong" },
  { css: "640px", name: "Sebesar laptop", end: NARROWEST, truth: "Di laptop pas, di HP separuhnya keluar layar" },
  { css: "100%", name: "Selebar tempatnya", end: NARROWEST, truth: "" },
];
/** Each answer is tried on every screen, from large to small and back. */
export function HowWide(props: SceneProps) {
  const [width, setWidth] = useState(WIDEST);
  const [at, setAt] = useState<number | null>(null);
  const [moving, setMoving] = useState(false);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const solved = at === 2 && !moving;
  const pick = (i: number) => {
    if (solved || moving) return;
    setAt(i);
    const end = WIDTHS[i]!.end;
    const finish = () => {
      setWidth(end);
      setMoving(false);
      journal.add({ lesson: LESSON, scene: "seberapa-lebar", kind: "guess", ok: i === 2, ...(i === 2 ? {} : { thought: `Lebar spanduk ${WIDTHS[i]!.css} aman di semua layar`, truth: WIDTHS[i]!.truth }) });
    };
    if (isCalm()) return finish();
    setMoving(true);
    const start = performance.now(), trip = end === WIDEST ? 1700 : 2500;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / trip);
      // Down and up once, or down, up and down again.
      const swing = (1 - Math.cos(t * Math.PI * (end === WIDEST ? 2 : 3))) / 2;
      setWidth(Math.round(WIDEST - (WIDEST - NARROWEST) * swing));
      if (t < 1) raf.current = requestAnimationFrame(step);
      else finish();
    };
    raf.current = requestAnimationFrame(step);
  };
  const wide = at === null ? "460px" : WIDTHS[at]!.css;
  return (
    <Scene {...props} id="seberapa-lebar" title="Seberapa lebar" ask="Tiap pilihan langsung dicoba dari laptop sampai HP." todo="Pilih lebar spanduk yang aman di semua layar." solved={solved} card={at !== null && !moving && !solved ? 1 : undefined}
      say={moving ? <p>Lagi dicoba di semua layar.</p> : at !== null && (solved ? <p><b>Aman di mana-mana.</b> <code>100%</code> artinya ikut lebar tempatnya, bukan angka mati.</p> : <p>{WIDTHS[at]!.truth}.</p>)}>
      <Stretch width={width} onWidth={(next) => { if (!moving) setWidth(next); }}>
        <div className={css.blocks}><h2 className={css.big}>Warung Bu Sri</h2><div className={css.banner} style={{ width: wide }}>Jumat gratis es teh</div><p>Nasi uduk, gorengan, dan kopi.</p></div>
      </Stretch>
      <div className="stack">
        <Code title="gaya.css"><Line hot><Tag>.spanduk</Tag> {"{"} width: {wide}; {"}"}</Line></Code>
        <div className="options paths three" role="group" aria-label="Pilih lebar spanduk">
          {WIDTHS.map((one, i) => <button type="button" key={one.css} aria-pressed={at === i} disabled={moving} onClick={() => pick(i)}><span><code>{one.css}</code><small>{one.name}</small></span></button>)}
        </div>
      </div>
    </Scene>
  );
}

/** Two properties and three cards. A goal only counts once it has been seen at that width. */
export function LetThemWrap(props: SceneProps) {
  const [width, setWidth] = useState(WIDEST);
  const [display, setDisplay] = useState<"block" | "flex">("block");
  const [wrap, setWrap] = useState<"nowrap" | "wrap">("nowrap");
  const beside = display === "flex" && (wrap === "nowrap" || width >= 600);
  const outside = display === "flex" && wrap === "nowrap" && width < 600;
  const [seen, setSeen] = useState({ phone: false, laptop: false });
  useEffect(() => {
    if (width <= 360 && !outside) setSeen((old) => ({ ...old, phone: true }));
    if (width >= 600 && beside) setSeen((old) => ({ ...old, laptop: true }));
  }, [width, outside, beside]);
  const solved = seen.phone && seen.laptop && display === "flex" && wrap === "wrap";
  const change = (act: () => void) => { if (!solved) { setSeen({ phone: false, laptop: false }); act(); } };
  return (
    <Scene {...props} id="boleh-turun" title="Berjajar, tapi tahu diri" solved={solved} card={outside ? 3 : undefined}
      ask="Di laptop kartunya harus berjajar, di HP nggak boleh ada yang keluar layar." todo="Pilih kodenya, lalu tarik layarnya buat ngecek."
      say={<>
        <ul className="goals"><li data-done={seen.laptop}>Di laptop berjajar</li><li data-done={seen.phone}>Di HP nggak ada yang keluar</li></ul>
        {solved ? <p><b>flex</b> bikin berjajar, <b>wrap</b> bikin yang nggak muat turun ke bawah.</p>
          : outside ? <p>Kartunya maksa berjajar sampai keluar layar.</p>
          : display === "block" && width >= 600 ? <p>Masih tumpuk ke bawah, padahal layarnya lega.</p> : null}
      </>}
      hints={["Yang bikin berjajar itu display: flex.", "Waktu nggak muat, kartunya harus boleh turun: flex-wrap: wrap."]}>
      <Stretch width={width} onWidth={setWidth}>
        <div className={css.blocks}><div className={css.trio} style={{ display, flexWrap: wrap }}>{["Nasi uduk", "Es teh", "Gorengan"].map((name) => <div key={name}>{name}</div>)}</div></div>
      </Stretch>
      <Code title="gaya.css">
        <Line><Tag>.menu</Tag> {"{"}</Line>
        <Line indent={1}>display:{" "}<span className="choice" role="group" aria-label="display">{(["block", "flex"] as const).map((one) => <button type="button" key={one} aria-pressed={display === one} onClick={() => change(() => setDisplay(one))}>{one}</button>)}</span></Line>
        <Line indent={1}>flex-wrap:{" "}<span className="choice" role="group" aria-label="flex-wrap">{(["nowrap", "wrap"] as const).map((one) => <button type="button" key={one} aria-pressed={wrap === one} onClick={() => change(() => setWrap(one))}>{one}</button>)}</span></Line>
        <Line>{"}"}</Line>
      </Code>
    </Scene>
  );
}

const TRIP = {
  html: `<h1>Trip ke Bromo</h1><div class="foto">Foto matahari terbit</div><div class="daftar"><div class="kartu">Jaket</div><div class="kartu">Senter</div><div class="kartu">Sarung</div></div>`,
  css: `.foto {
  width: 560px;
  height: 90px;
  background: #ffd3f6;
}
.daftar {
  display: flex;
  gap: 12px;
}
.kartu {
  flex: 0 0 170px;
  padding: 14px;
  background: #cfd5ff;
}`,
};
/** Looks at the page at two widths, then puts it back. */
export function TypeTheWidth(props: SceneProps) {
  const [phone, setPhone] = useState(true);
  return (
    <TypeIt {...props} id="ketik-lebar" next="Lanjut" title="Ketik CSS-nya" address="bromo.contoh" file="gaya.css" start={TRIP} width={phone ? NARROWEST : WIDEST} wide={WIDEST}
      controls={<span className="levels" role="group" aria-label="Ukuran layar">{([["HP", true], ["Laptop", false]] as const).map(([name, small]) => <button type="button" key={name} aria-pressed={phone === small} onClick={() => setPhone(small)}>{name}</button>)}</span>}
      ask="Di laptop kartunya harus tetap berjajar."
      todo="Ketik [CSS]-nya supaya foto dan kartu muat di HP."
      goals={(doc) => {
        const cards = () => [...doc.querySelectorAll(".kartu")].map((card) => card.getBoundingClientRect());
        const photo = doc.querySelector(".foto")!;
        return [
          ["Fotonya muat di HP", () => at(doc, NARROWEST, () => { const box = photo.getBoundingClientRect(); return box.right <= NARROWEST && box.width >= 200 && box.height >= 40; })],
          ["Kartunya muat di HP", () => at(doc, NARROWEST, () => cards().every((box) => box.right <= NARROWEST && box.width >= 80))],
          ["Di laptop tetap berjajar", () => at(doc, WIDEST, () => new Set(cards().map((box) => Math.round(box.top))).size === 1)],
        ];
      }}
      done={({ css: typed }) => /\.foto\s*\{[^}]*width/.test(typed)
        ? <p><b>Halamanmu siap dibuka di HP siapa pun.</b> Di Bengkel level Sedang, semua yang barusan kamu ketik bakal kepakai.</p>
        : <p><b>Menghapus width juga benar.</b> Kotak biasa otomatis selebar tempatnya, jadi <code>width: 100%</code> di sini boleh nggak ditulis.</p>}
      hints={["Lebar foto jangan angka mati. Ingat yang ikut lebar tempatnya.", "flex: 0 0 170px artinya lebar kartunya tetap 170px. Baris itu nggak perlu diubah.", "Foto: width: 100%;", "Di .daftar tambah satu baris: flex-wrap: wrap;"]} />
  );
}

export const ScreenTogether = (props: SceneProps) => (
  <Walk {...props} turns={screenTurns} view={screenView} done={<p><b>Perbaiki, lalu cek dua-duanya.</b> HP dan laptop selalu dilihat bergantian.</p>} />
);
export const ScreenRecall = (props: SceneProps) => <Recall {...props} asked={screenQuestions} />;
