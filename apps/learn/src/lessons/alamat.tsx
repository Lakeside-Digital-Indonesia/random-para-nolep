import { type ReactNode, useEffect, useRef, useState } from "react";
import { journal } from "../lib/journal";
import { Code, Line, Tag } from "../toys/Code";
import { Icon } from "../toys/Icon";
import { Page } from "../toys/Page";
import { Path } from "../toys/Path";
import { Recall } from "./Ingat";
import { TypeIt } from "./Ketik";
import { Walk } from "./Langkah";
import { addressQuestions, addressTurns, addressView } from "./teori-alamat";
import { Scene, type SceneProps } from "./Scene";
import css from "./alamat.module.css";

const LESSON = "alamat";
type Folder = { [name: string]: Folder | null };
/** Folders are objects, files are null. */
const DISK: Folder = { "halaman.html": null, "menu.html": null, foto: { "moci.png": null, warung: { "depan.png": null, "dapur.png": null } } };

const TRIES = [
  { path: "moci.png", walk: ["buka folder halaman", "cari moci.png", "nggak ada"], why: "Fotonya ada di dalam folder foto, bukan di sebelah halamannya" },
  { path: "Foto/moci.png", walk: ["cari folder Foto", "yang ada foto, huruf kecil", "nggak ketemu"], why: "Huruf besar dan kecil dianggap beda di banyak server" },
  { path: "foto/moci.png", walk: ["buka folder foto", "cari moci.png", "ketemu"], why: "" },
];
/** Three addresses, and what the browser does with each. */
export function WhichAddress(props: SceneProps) {
  const [at, setAt] = useState<number | null>(null);
  const solved = at === 2;
  const pick = (i: number) => {
    if (solved) return;
    setAt(i);
    journal.add({ lesson: LESSON, scene: "alamat-mana", kind: "guess", ok: i === 2, ...(i === 2 ? {} : { thought: `Alamat fotonya ${TRIES[i]!.path}`, truth: TRIES[i]!.why }) });
  };
  return (
    <Scene {...props} miss={at !== null && !solved} id="alamat-mana" title="Fotonya hilang" ask="File foto Moci ada, tapi nggak muncul di halamannya." todo="Cek letak fotonya di folder, lalu pilih alamat yang benar." solved={solved}
      say={at !== null && <>
        <ol className={css.walk} aria-label="Yang dilakukan browser">{TRIES[at]!.walk.map((step) => <li key={step}>{step}</li>)}</ol>
        {solved ? <p><b>Moci pulang.</b> Garis miring artinya "masuk ke folder ini". Alamat kayak gini namanya <b>path</b>.</p> : <p>{TRIES[at]!.why}.</p>}
      </>}
      hints={["Fotonya dibungkus satu folder."]}>
      <Page address="moci.contoh">
        {solved ? <img className="real" src="/foto/moci.png" alt="Moci, kucing putih berkacamata" width="150" height="150" /> : <div className="lost" role="img" aria-label="Foto tidak muncul">foto?</div>}
        <h2 className="big">Moci</h2>
      </Page>
      <div className="stack">
        <Tree />
        <div className="options paths" role="group" aria-label="Pilih alamat fotonya">
          {TRIES.map((one, i) => <button type="button" key={one.path} aria-pressed={at === i} onClick={() => pick(i)}><code>src="{one.path}"</code></button>)}
        </div>
      </div>
    </Scene>
  );
}
const Tree = () => (
  <ul className="disk" aria-label="Isi laptop">
    <li><Icon kind="page" />halaman.html</li>
    <li><Icon kind="open" /><b>foto</b><ul><li><Icon kind="photo" />moci.png</li></ul></li>
  </ul>
);

const ORDERS = [
  { code: ['<img src="', "foto/moci.png", '">'], path: "foto/moci.png" },
  { code: ['<a href="', "menu.html", '">Menu</a>'], path: "menu.html" },
  { code: ['<img src="', "foto/warung/dapur.png", '">'], path: "foto/warung/dapur.png" },
  { code: ['<img src="', "foto/raka.png", '">'], path: "foto/raka.png", missing: true },
] as const;
/** The learner is the browser: read an address, walk there, bring the file or say it is not there. */
export function BeTheBrowser(props: SceneProps) {
  const [turn, setTurn] = useState(0);
  const [here, setHere] = useState<string[]>([]);
  const [note, setNote] = useState<ReactNode>(null);
  const [slipped, setSlipped] = useState(false);
  const solved = turn === ORDERS.length;
  const order = ORDERS[turn];
  // Another folder is read from its name down.
  const shelf = useRef<HTMLElement>(null);
  useEffect(() => { shelf.current!.scrollTop = 0; }, [here]);
  const inside = here.reduce<Folder>((folder, name) => folder[name]!, DISK);
  const folder = order?.path.split("/").slice(0, -1).join("/");
  const next = (text: ReactNode) => { setTurn(turn + 1); setHere([]); setNote(text); setSlipped(false); };
  const miss = (thought: string, truth: string) => {
    setNote(<p>{truth}.</p>);
    setSlipped(true);
    journal.add({ lesson: LESSON, scene: "jadi-browser", kind: "guess", ok: false, thought, truth });
  };
  const take = (name: string) => {
    if (!order) return;
    const path = [...here, name].join("/");
    if (path === order.path) next(<p><b>Ketemu.</b> {order.path} dikirim ke halaman.</p>);
    else miss(`${order.path} itu file ${path}`, `Itu ${path}, padahal yang diminta ${order.path}`);
  };
  const giveUp = () => {
    if (!order) return;
    if (here.join("/") !== folder) miss(`${order.path} nggak ada`, folder ? `Belum tentu, folder ${folder} belum kamu buka` : "Alamatnya nggak punya folder, jadi carinya di luar semua folder");
    else if ("missing" in order) next(<p><b>Betul, 404.</b> Itu kode dari server buat bilang file-nya nggak ada.</p>);
    else miss(`${order.path} nggak ada`, `File ${order.path.split("/").at(-1)} ada kok di folder ini`);
  };
  return (
    <Scene {...props} id="jadi-browser" title="Sekarang kamu browsernya" solved={solved} card={slipped ? 1 : undefined}
      ask="Halaman butuh empat file, dan kamu yang mengambilkan." step={turn}
      todo={order ? <>Ambil file <Path parts={order.path.split("/")} walked={here} /></> : "Keempat [request] sudah beres."}
      say={<>{note}{solved && <p><b>src</b> buat foto, <b>href</b> buat link. Cara baca alamatnya sama persis.</p>}</>}
      hints={["Baca alamatnya dari kiri. Nama sebelum garis miring itu folder, buka satu-satu.", "Foldernya sudah benar tapi filenya nggak ada? Pencet Filenya nggak ada."]}>
      <Code title="halaman.html" still>
        {ORDERS.map(({ code, path, ...rest }, i) => (
          <Line key={path} hot={i === turn}>
            <Tag>{code[0]}</Tag>{path}<Tag>{code[2]}</Tag>
            {i < turn && <span className={css.stamp} data-ok={!("missing" in rest)}>{"missing" in rest ? "404" : "ada"}</span>}
          </Line>
        ))}
      </Code>
      <section className={css.finder} aria-label="Folder" tabIndex={solved ? 0 : undefined} ref={shelf}>
        <header>
          <Icon kind={here.length ? "open" : "laptop"} />
          <p>{here.length ? <>Di dalam folder <b>{here.at(-1)}</b></> : <b>Isi laptop</b>}</p>
          {here.length > 0 && <button type="button" onClick={() => setHere(here.slice(0, -1))}>Keluar folder</button>}
        </header>
        <ul>
          {Object.entries(inside).map(([name, content]) => (
            <li key={name}>
              <button type="button" data-kind={content ? "folder" : "file"} disabled={solved} onClick={() => (content ? setHere([...here, name]) : take(name))}>
                <Icon kind={content ? "folder" : name.endsWith(".png") ? "photo" : "page"} />
                <span>{name}{content && <small>Folder, isinya {Object.keys(content).length}</small>}</span>
                <em>{content ? "Buka" : "Ambil"}</em>
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={css.none} disabled={solved} onClick={giveUp}>Filenya nggak ada</button>
      </section>
    </Scene>
  );
}

const ALTS = [
  { text: "IMG_2031.png", heard: "Itu nama file. Yang dengar tetap nggak tahu gambarnya apa" },
  { text: "foto", heard: "Orang sudah tahu itu foto. Fotonya tentang apa?" },
  { text: "Moci berkacamata di depan laptop", heard: "" },
];
/** The photo fails for someone. Only the words are left. */
export function SayThePhoto(props: SceneProps) {
  const [at, setAt] = useState<number | null>(null);
  const solved = at === 2;
  const pick = (i: number) => {
    if (solved) return;
    setAt(i);
    journal.add({ lesson: LESSON, scene: "ceritain-foto", kind: "guess", ok: i === 2, ...(i === 2 ? {} : { thought: `alt cukup diisi "${ALTS[i]!.text}"`, truth: ALTS[i]!.heard }) });
  };
  return (
    <Scene {...props} id="ceritain-foto" title="Kuotanya habis" solved={solved} card={at !== null && !solved ? 3 : undefined}
      ask={<>Fotonya gagal terbuka di HP temanmu. Yang tampil cuma isi <code>alt</code>.</>} todo="Pilih tulisan yang bikin dia kebayang fotonya."
      say={at !== null && (solved ? <p><b>Kebayang, kan?</b> Orang yang nggak bisa melihat juga dengar tulisan ini dari HP-nya. Itu gunanya <b>alt</b>.</p> : <p>{ALTS[at]!.heard}.</p>)}>
      <Page address="moci.contoh">
        <div className="lost words">{at === null ? "" : ALTS[at]!.text}</div>
        <h2 className="big">Moci</h2>
      </Page>
      <div className="stack">
        <Code title="halaman.html"><Line hot><Tag>&lt;img src="</Tag>foto/moci.png<Tag>" alt="</Tag>{at === null ? "" : ALTS[at]!.text}<Tag>"&gt;</Tag></Line></Code>
        <div className="options paths" role="group" aria-label="Pilih isi alt">
          {ALTS.map((one, i) => <button type="button" key={one.text} aria-pressed={at === i} onClick={() => pick(i)}>{one.text}</button>)}
        </div>
      </div>
    </Scene>
  );
}

const PROFILE = `<h1>Moci</h1>
<img src="moci.png" alt="">
<p>Kucing paling santai se-RT.</p>
<a href="menu.htm">Lihat menu</a>`;
export const TypeTheAddress = (props: SceneProps) => (
  <TypeIt {...props} id="ketik-alamat" next="Lanjut" title="Ketik alamatnya" address="moci.contoh" file="halaman.html" start={{ html: PROFILE, css: "" }}
    ask={<p>File yang ada: <code>foto/moci.png</code> dan <code>menu.html</code>.</p>} todo={<>Benerin alamat foto, isi <code>alt</code>, dan alamat link-nya.</>}
    goals={(doc) => {
      const photo = doc.querySelector("img"), alt = photo?.alt.trim() ?? "";
      return [
        ["Fotonya muncul", () => !!photo?.naturalWidth],
        ["alt-nya menceritakan fotonya", () => alt.length >= 6 && /\s/.test(alt)],
        ["Link-nya ke menu.html", () => doc.querySelector("a")?.getAttribute("href")?.trim().replace(/^\.\//, "") === "menu.html"],
      ];
    }}
    done={<p><b>Tiga alamat, tiga-tiganya nyampe.</b> Foto hilang di web mana pun, sekarang kamu tahu carinya di mana.</p>}
    hints={["Fotonya ada di dalam folder foto.", "alt diisi di antara dua tanda kutipnya, minimal dua kata.", "Akhiran file link-nya kurang satu huruf."]} />
);

export const AddressTogether = (props: SceneProps) => (
  <Walk {...props} turns={addressTurns} view={addressView} done={<p><b>Baca dari kiri, buka foldernya satu-satu.</b> Terakhir, cocokkan hurufnya.</p>} />
);
export const AddressRecall = (props: SceneProps) => <Recall {...props} asked={addressQuestions} />;
