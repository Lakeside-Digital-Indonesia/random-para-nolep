import { type ComponentType, useEffect, useRef, useState } from "react";
import type { SceneProps } from "../../lessons/Scene";
import { tell } from "../../Istilah";
import { plainOf } from "../../lib/istilah";
import { journal } from "../../lib/journal";
import comic from "../Comic.module.css";
import { Actor, Frame } from "../Frame";
import type { Feedback } from "../Feedback";
import { Drawing, Labels } from "../Props";
import { count, legendOf, names, rows } from "./misi-hp-kotak";
import css from "./misi-hp-lab.module.css";

type Hp = {
  /** How many boxes each room has. */
  ram: number; disk: number;
  /** The apps that are open, one letter each. */
  apps: string;
  /** The photo in the camera. It stays in RAM until the camera closes, saved or not. */
  shot: "" | "new" | "saved";
  files: string;
  on: boolean;
};
const BOXES = { K: 3, M: 2, G: 4, E: 2 };
type App = keyof typeof BOXES;
const [LEAST, MOST, VIDEO] = [4, 10, 3];
export const START: Hp = { ram: 8, disk: 8, apps: "KM", shot: "", files: "VVVFF", on: true };

export const workOf = (hp: Hp) => [...hp.apps].map(app => app.repeat(BOXES[app as App])).join("") + (hp.shot && "F");
/** What came of one press: what changed, what did not, and the phone after it. A refusal hands back the same phone. */
type Result = { hp: Hp; did: string; kept: string; says: string; refused?: boolean };
export type Action = { kind: "ram" | "disk"; by: 1 | -1 } | { kind: "app"; app: App } | { kind: "camera" | "addVideo" | "dropVideo" | "dropPhoto" | "power" };

/** One press changes one thing. Nothing here is judged or written down. */
export function act(hp: Hp, action: Action): Result {
  const work = workOf(hp), room = { ram: hp.ram - work.length, disk: hp.disk - hp.files.length };
  const no = (did: string, kept: string): Result => ({ hp, did, kept, says: "Kok nggak bisa?", refused: true });
  const still = "Penyimpanan tidak berubah.", same = "RAM tidak berubah.";

  if (action.kind === "ram" || action.kind === "disk") {
    const { kind, by } = action, name = kind === "ram" ? "RAM" : "Penyimpanan", was = hp[kind], size = was + by, used = kind === "ram" ? work.length : hp.files.length;
    if (size > MOST) return no(`${name} di lab ini paling banyak ${MOST} kotak.`, "Ukurannya tetap.");
    if (size < LEAST) return no(`${name} di lab ini paling sedikit ${LEAST} kotak.`, "Ukurannya tetap.");
    if (size < used) return no(`${name} tidak bisa jadi ${size} kotak. Yang terpakai ${used}.`, kind === "ram" ? "Tutup aplikasi dulu." : "Hapus foto atau video dulu.");
    const other = kind === "ram" ? `Penyimpanan tetap ${hp.disk} kotak, sisa ${room.disk}.` : `RAM tetap ${hp.ram} kotak, sisa ${room.ram}.`;
    return { hp: kind === "ram" ? { ...hp, ram: size } : { ...hp, disk: size }, did: `${name} dari ${was} jadi ${size} kotak, sisa ${size - used}.`, kept: other, says: "Yang satunya tetap." };
  }
  if (action.kind === "power") {
    if (!hp.on) return { hp: { ...hp, on: true }, did: "HP menyala. Belum ada aplikasi yang terbuka.", kept: "Isi penyimpanan sama seperti sebelum HP mati.", says: "Nyala lagi." };
    return { hp: { ...hp, on: false, apps: "", shot: "" }, did: "HP mati. RAM kosong." + (hp.shot === "new" ? " Foto yang belum disimpan hilang." : ""),
      kept: hp.files ? `Yang selesai disimpan tetap ada: ${count(hp.files).join(", ")} kotak.` : "Penyimpanan memang sudah kosong.", says: hp.shot === "new" ? "Yah, fotonya!" : "Gelap." };
  }
  if (!hp.on) return no("HP sedang mati, jadi tidak ada yang bisa dijalankan.", "Nyalakan HP dulu.");
  if (action.kind === "app") {
    const { app } = action, need = BOXES[app], name = names[app];
    if (hp.apps.includes(app)) {
      const lost = app === "K" && hp.shot === "new", freed = need + (app === "K" && hp.shot ? 1 : 0);
      return { hp: { ...hp, apps: hp.apps.replace(app, ""), shot: app === "K" ? "" : hp.shot },
        did: `${name} ditutup. RAM dapat ${freed} kotak kosong.` + (lost ? " Foto yang belum disimpan hilang." : ""), kept: still, says: lost ? "Yah, fotonya!" : "RAM-nya longgar." };
    }
    if (room.ram < need) return no(`${name} perlu ${need} kotak RAM, sisanya ${room.ram}.`, room.disk ? `Penyimpanan punya ${room.disk} kotak kosong, tapi aplikasi terbuka di RAM.` : still);
    return { hp: { ...hp, apps: hp.apps + app }, did: `${name} terbuka dan memakai ${need} kotak RAM.`, kept: still, says: "Kebuka!" };
  }
  if (action.kind === "camera") {
    if (hp.shot === "new") {
      if (!room.disk) return no("Penyimpanan penuh. Foto perlu 1 kotak di sana.", "Fotonya masih di RAM, belum tersimpan.");
      return { hp: { ...hp, shot: "saved", files: hp.files + "F" }, did: "Foto selesai disimpan dan memakai 1 kotak penyimpanan.", kept: "RAM tidak berubah. Fotonya masih terbuka di kamera.", says: "Aman!" };
    }
    if (!hp.apps.includes("K")) return no("Kameranya belum terbuka.", "Buka kamera dulu.");
    if (hp.shot) return { hp: { ...hp, shot: "new" }, did: "Moci dipotret lagi. Foto barunya belum disimpan.", kept: "Jumlah kotak yang terpakai tetap.", says: "Senyum, Moci!" };
    if (!room.ram) return no("Foto yang baru dipotret perlu 1 kotak RAM, sisanya 0.", still);
    return { hp: { ...hp, shot: "new" }, did: "Moci dipotret. Fotonya memakai 1 kotak RAM dan belum disimpan.", kept: still, says: "Senyum, Moci!" };
  }
  if (action.kind === "addVideo") return room.disk < VIDEO
    ? no(`Video perlu ${VIDEO} kotak penyimpanan, sisanya ${room.disk}.`, room.ram ? `RAM punya ${room.ram} kotak kosong, tapi video disimpan di penyimpanan.` : same)
    : { hp: { ...hp, files: hp.files + "V".repeat(VIDEO) }, did: `Satu video contoh masuk dan memakai ${VIDEO} kotak penyimpanan.`, kept: same, says: "Video Moci lagi." };
  const [code, size] = action.kind === "dropVideo" ? ["V" as const, VIDEO] : ["F" as const, 1], name = names[code].toLowerCase();
  if (!hp.files.includes(code)) return no(`Tidak ada ${name} di penyimpanan.`, "Tidak ada yang dihapus.");
  return { hp: { ...hp, files: hp.files.replace(code.repeat(size), "") }, did: `Satu ${name} contoh dihapus. Penyimpanan dapat ${size} kotak kosong.`, kept: same, says: "Itu cuma contoh." };
}

/** A phone set up for one question. What comes of it is for the learner to see. */
const TRIES: { name: string; hp: Hp; did: string; ask: string }[] = [
  { name: "RAM sempit", hp: { ...START, apps: "KME" }, did: "Game perlu 4 kotak RAM, sisanya 1.", ask: "Tebak dulu game-nya terbuka atau tidak, lalu tambah penyimpanan dan coba." },
  { name: "Foto belum disimpan", hp: { ...START, shot: "new" }, did: "Moci baru dipotret. Fotonya belum disimpan.", ask: "Tebak dulu fotonya masih ada atau tidak, lalu matikan HP dan nyalakan lagi." },
  { name: "Penyimpanan penuh", hp: { ...START, shot: "new", files: "VVVVVVFF" }, did: "Foto baru belum disimpan, dan penyimpanan sisa 0.", ask: "Tebak dulu fotonya muat atau tidak, lalu hentikan musik dan coba simpan." },
];

type Session = { hp: Hp; did: string; ask: string; says: string; feedback?: Feedback; startled?: boolean; trace: string[]; turn: number };
const fresh = (turn = 0): Session => ({ hp: START, did: "Ini HP contoh. Aplikasi yang terbuka memakai [RAM].", ask: "Ubah satu hal, lihat barisnya, lalu ubah yang lain.", says: "Bebas dicoba!", trace: [], turn });

type Menu = "awal" | "ukuran" | "aplikasi" | "berkas" | "coba" | "jejak";
type Button = { id: string; label: string; press: () => void };
function Lab({ now, set, onLeave }: { now: Session; set: (next: Session) => void; onLeave: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [menu, open] = useState<Menu>("awal");
  const { hp } = now, work = workOf(hp);
  useEffect(() => { if (!dialog.current!.open) dialog.current!.showModal(); }, []);
  // The shared frame leaves the focus alone in a dialog. A new set of buttons starts at its first one.
  useEffect(() => dialog.current!.querySelector<HTMLElement>("[data-comic] [data-press]")?.focus({ preventScroll: true }), [menu]);

  const to = (next: Menu, label: string): Button => ({ id: next, label, press: () => open(next) });
  const does = (id: string, label: string, action: Action): Button => ({ id, label, press: () => {
    const { did, kept, says, refused, hp: after } = act(hp, action);
    set({ hp: after, did, ask: kept, says, feedback: "seen", startled: refused, trace: [...now.trace, `${did} ${kept}`], turn: now.turn + 1 });
  } });
  const app = (code: App) => does(code, (hp.apps.includes(code) ? code === "M" ? "Hentikan" : "Tutup" : code === "M" ? "Putar" : "Buka") + " " + names[code].toLowerCase(), { kind: "app", app: code });
  const back = to("awal", "Kembali");
  const menus: Record<Menu, Button[]> = {
    awal: [to("ukuran", "Ukuran ruang"), to("aplikasi", "Aplikasi"), to("berkas", "Foto & video"), does("power", hp.on ? "Matikan HP" : "Nyalakan HP", { kind: "power" }), to("coba", "Ide percobaan"), to("jejak", "Lihat jejak")],
    ukuran: [does("r-", "Kurangi RAM", { kind: "ram", by: -1 }), does("r+", "Tambah RAM", { kind: "ram", by: 1 }), does("d-", "Kurangi penyimpanan", { kind: "disk", by: -1 }), does("d+", "Tambah penyimpanan", { kind: "disk", by: 1 }), back],
    aplikasi: [app("K"), app("M"), app("G"), app("E"), back],
    berkas: [does("camera", hp.shot === "new" ? "Simpan foto" : "Potret Moci", { kind: "camera" }), does("v+", "Tambah video", { kind: "addVideo" }), does("f-", "Hapus foto", { kind: "dropPhoto" }), does("v-", "Hapus video", { kind: "dropVideo" }), back],
    coba: [...TRIES.map(({ name, hp: ready, did, ask }): Button => ({ id: name, label: name, press: () => {
      set({ hp: ready, did, ask, says: "Tebak dulu, yuk.", feedback: "guess", trace: [`Percobaan "${name}" disiapkan. ${did}`], turn: now.turn + 1 });
      open("awal");
    } })), back],
    jejak: [back],
  };
  const pairs = menus[menu].reduce<Button[][]>((all, one, i) => (i % 2 ? all.at(-1)!.push(one) : all.push([one]), all), []);
  const label = `RAM ${hp.ram} kotak. ${[...count(work), `Kosong ${hp.ram - work.length}`].join(", ")}. Penyimpanan ${hp.disk} kotak. ${[...count(hp.files), `Kosong ${hp.disk - hp.files.length}`].join(", ")}.` + (hp.on ? "" : " HP mati.");
  const { art, view, legend } = rows([{ name: "RAM", items: work, size: hp.ram, tone: "var(--accent)" }, { name: "Simpan", items: hp.files, size: hp.disk, tone: "var(--signal)" }], label, [...(hp.on ? [] : ["HP mati"]), ...legendOf(work + hp.files)]);

  return <dialog ref={dialog} className={`guide ${css.lab}`} aria-label="Lab HP bebas" onClose={onLeave}>
    <div className="play">
      <header className="bar">
        <button type="button" className="help" onClick={() => dialog.current!.close()}>Keluar lab</button>
        <span className="stage">Lab HP bebas</span>
        <button type="button" className="help" onClick={() => { set(fresh(now.turn + 1)); open("awal"); }}>Ulang dari awal</button>
      </header>
      <div className={css.stage}>
        <h1 className="sr">Lab HP bebas</h1>
        <Frame part="lab" shot="duo" tools focus={null} turn={now.turn} feedback={menu === "jejak" ? undefined : now.feedback}
          status={menu === "jejak"
            ? <>
              <p className={comic.task}>{now.trace.length ? "Yang terbaru di atas." : "Belum ada yang diubah."}</p>
              {now.trace.length > 0 && <ol className={css.trace} reversed tabIndex={0} aria-label="Jejak perubahan">{now.trace.map((line, i) => <li key={i}>{line}</li>).reverse()}</ol>}
            </>
            : <><p className={comic.task}>{tell(now.did)}</p><p className={now.feedback === "seen" ? comic.task : undefined}>{tell(now.ask)}</p></>}
          actions={pairs.map(pair => <div key={menu + pair[0]!.id} className={comic.pair}>{pair.map(({ id, label, press }) =>
            <button type="button" key={id} data-press className={label === "Kembali" ? comic.tool : undefined} onClick={press}>{label}</button>)}</div>)}>
          <section className={comic.devices}>
            <Drawing view={view!}>{art}</Drawing>
            <span className="sr">{label}</span>
            <Labels>{legend!.map(item => <span key={item}>{item}</span>)}</Labels>
          </section>
          <Actor cat="Dini" feedback={now.feedback} mood={now.startled ? "Kaget" : now.feedback === "guess" ? "Bingung" : "Biasa"}>{plainOf(now.says)}</Actor>
        </Frame>
      </div>
    </div>
  </dialog>;
}

/**
 * Puts the way into the lab under a part of the mission. The part stays where it is behind the dialog, so leaving loses nothing.
 * With `solved` it is only there for who passed the mission before, and until the first press, so it never sits beside a challenge.
 */
export function withLab(Part: ComponentType<SceneProps>, solved = false) {
  return function PartWithLab(props: SceneProps) {
    const [shown, show] = useState(() => !solved || journal.all().some(entry => entry.lesson === props.lesson && entry.kind === "passed"));
    const [inside, enter] = useState(false);
    const [now, set] = useState(fresh);
    return <div className={shown ? css.page : css.bare}>
      <div className={css.bare} onClick={solved ? () => show(false) : undefined}><Part {...props} /></div>
      {shown && <button type="button" className={css.door} onClick={() => enter(true)}>Lab HP bebas</button>}
      {inside && <Lab now={now} set={set} onLeave={() => enter(false)} />}
    </div>;
  };
}
