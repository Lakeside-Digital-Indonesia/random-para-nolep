import { Sheet } from "./characters/Sheet";
import { Comic } from "./comic/Comic";
import { useState } from "react";
import { ActionButton, Alert, Area, Board, Field, NavLink, Screen, Submit } from "../Form";
import { Block, Empty, Page } from "../Page";
import { predict } from "../comic/dasar/memori-coba";
import { Explore } from "../lessons/Experiment";
import { SettingsButton, Top } from "../Top";
import { Barcode, Steps, Strip, Wall } from "../ui/art";
import { catalog, type Group } from "./catalog";
import { ExerciseExample } from "./ExerciseExample";
import { FeedbackExample } from "./FeedbackExample";
import { MenuExample } from "./MenuExample";
import tree from "../SkillTree.module.css";
import css from "./Gallery.module.css";

function FormExample({ state }: { state: string }) {
  const wrong = state === "Salah", busy = state === "Memuat", disabled = state === "Mati";
  const [status, setStatus] = useState("");
  return <Screen name="contoh" tone="lanjut" mark="?" pose="tanya" title="Catatan latihan"
    detail={<p>Contoh ini hanya berlaku selama kamu membuka galeri.</p>}>
    <Board form={{ onSubmit: event => { event.preventDefault(); if (!busy && !disabled) setStatus("Contoh selesai. Isian tetap di sini."); } }}
      action={disabled ? <ActionButton disabled>Selesai</ActionButton> : <Submit busy={busy}>Selesai</Submit>}
      more={<><ActionButton variant="text" disabled={disabled} busy={busy} onClick={() => setStatus("Draf disimpan sementara.")}>Simpan draf</ActionButton><NavLink variant="text" href="#/lupa">Butuh bantuan?</NavLink></>}>
      <Field label="Judul" disabled={disabled || busy} defaultValue={state === "Terisi" ? "Laptop Raka" : ""}
        hint="Pakai beberapa kata." error={wrong ? "Judul belum diisi." : undefined} />
      <Field label="Kata sandi" type="password" disabled={disabled || busy} defaultValue={state === "Terisi" ? "rahasia123" : ""}
        hint="Minimal 8 huruf." error={wrong ? "Kata sandi minimal 8 huruf." : undefined} />
      <Area label="Catatan" disabled={disabled || busy} defaultValue={state === "Terisi" ? "Laptop tertutup, jadi tidak ada yang menjawab." : ""} />
      <Alert>{wrong ? "Isi judul lalu coba lagi." : undefined}</Alert>
      <p role="status">{status}</p>
    </Board>
  </Screen>;
}

function PageExample({ state }: { state: string }) {
  const rows = state === "Panjang" ? 12 : 2;
  return <Page bar={<a href="#/">Menu</a>} title={<>Contoh <em>halaman</em></>}>
    {state === "Kosong" ? <Empty pose="tanya"><p>Belum ada isinya. Yang baru muncul di sini.</p></Empty>
      : Array.from({ length: rows }, (_, i) => <Block key={i} id={`contoh-${i}`} title={i % 2 ? "Judul yang panjang sekali sampai harus turun baris" : "Raka"} aside={<NavLink href="#/skill">Buka bagian {i + 1}</NavLink>}><p className={css.inBlock}>Isi bagian ke-{i + 1}.</p></Block>)}
  </Page>;
}

function ProgressExample({ state }: { state: string }) {
  const at = state === "Kosong" ? 0 : state === "Tamat" ? 8 : 4;
  return <><Top home={false} /><main className={css.progress}>
    <Wall lights={at === 8} />
    <section><Barcode label={`LATIHAN ${at}/8`} /><h1>{at} dari 8 bagian</h1>
      <Steps at={at} of={8} />
      <div className={css.tape}><Strip className={tree.status!} text={`Latihan /// ${at} dari 8 bagian`} /></div>
    </section>
  </main></>;
}

const examples = { Menu: MenuExample, Formulir: FormExample, Latihan: ExerciseExample, "Umpan balik": FeedbackExample, Halaman: PageExample, Progres: ProgressExample } satisfies Record<Group, unknown>;

function RamPilot() {
  const [run, reset] = useState(0);
  const restart = () => reset(run + 1);
  return <div className="play">
    <header className="bar">
      <a href="./#/gaya">Galeri</a>
      <span className="serial">Pilot RAM</span>
      <button className="help" onClick={restart}>Ulangi</button>
      <SettingsButton />
    </header>
    <main><Explore key={run} start={predict} part="coba" number={3} finish={restart} /></main>
  </div>;
}

export function Gallery() {
  const [group, select] = useState<Group>("Menu");
  const [index, pick] = useState(0);
  const [notice, tell] = useState("");
  const [playing, play] = useState(() => new URLSearchParams(location.search).get("komik") === "penjawab");
  const [sheet, showSheet] = useState(() => new URLSearchParams(location.search).get("komik") === "karakter");
  if (new URLSearchParams(location.search).get("komik") === "memori") return <RamPilot />;
  if (sheet) return <Sheet exit={() => {
    history.replaceState(null, "", location.pathname + location.hash);
    showSheet(false);
  }} />;
  if (playing) return <Comic exit={() => {
    const url = new URL(location.href);
    url.searchParams.delete("komik");
    history.replaceState(null, "", url);
    play(false);
  }} />;
  const { states, parts } = catalog[group], state = states[index]!;
  const Example = examples[group];
  return <>
    <header className={css.tools}>
      <strong>Galeri gaya</strong>
      <label>Contoh<select value={group} onChange={event => { select(event.target.value as Group); pick(0); tell(""); }}>
        {Object.keys(catalog).map(name => <option key={name}>{name}</option>)}
      </select></label>
      <label>Keadaan<select value={index} onChange={event => { pick(Number(event.target.value)); tell(""); }}>
        {states.map((name, i) => <option key={name} value={i}>{name}</option>)}
      </select></label>
      <details><summary>Komponen ({parts.length})</summary><p>{parts.join(" · ")}</p></details>
      <button className={css.comic} onClick={() => showSheet(true)}>Karakter Raka dan Dini</button>
      <button className={css.comic} onClick={() => play(true)}>Mainkan Siapa yang menjawab?</button>
      <a href="#/">Keluar</a>
    </header>
    <div key={group + state} onClick={event => {
      const link = (event.target as Element).closest("a");
      if (!link || event.defaultPrevented) return;
      event.preventDefault();
      tell(`Tujuan contoh · ${link.hash}`);
    }}>
      <Example state={state} />
    </div>
    {notice && <button className={css.notice} aria-label={notice + ". Tutup"} onClick={() => tell("")}><span role="status">{notice}</span> ×</button>}
  </>;
}
