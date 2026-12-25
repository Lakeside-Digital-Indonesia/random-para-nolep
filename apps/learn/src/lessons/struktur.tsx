import { type ReactNode, useState } from "react";
import { Istilah } from "../Istilah";
import { journal } from "../lib/journal";
import { Code, Line, Tag } from "../toys/Code";
import { Page } from "../toys/Page";
import { Guided, type Mark, type Step } from "./Bareng";
import { type Question, Recall } from "./Ingat";
import { TypeIt } from "./Ketik";
import { Scene, type SceneProps } from "./Scene";

const LESSON = "struktur";
const WORDS = ["Mi Nolep", "Bahan", "Mi instan", "Telur"];

/** Pressing Enter in the code looks like the answer. The page shows why it is not. */
export function EnterTrap(props: SceneProps) {
  const [way, setWay] = useState<"enter" | "tanda" | null>(null);
  const solved = way === "tanda";
  const pick = (next: "enter" | "tanda") => {
    if (solved) return;
    setWay(next);
    journal.add({ lesson: LESSON, scene: "jebakan-enter", kind: "guess", ok: next === "tanda", ...(next === "tanda" ? {} : { thought: "Enter di kode bikin baris baru di halaman", truth: "Browser menganggap Enter sama dengan satu spasi" }) });
  };
  return (
    <Scene {...props} miss={way === "enter"} id="jebakan-enter" title="Numpuk semua" ask="Resep ini numpuk jadi satu kalimat." todo="Pilih cara supaya tiap bagian punya baris sendiri." solved={solved}
      say={way && (solved
        ? <p><b>Itu dia.</b> Browser cuma pindah baris kalau ada tag-nya.</p>
        : <p>Kodenya udah turun baris, tapi halamannya <b>tetap numpuk</b>. Buat <Istilah word="browser" />, turun baris (Enter) itu cuma spasi.</p>)}>
      <Page address="mi-nolep.contoh">{solved ? WORDS.map((word) => <p key={word}>{word}</p>) : <span className="plain">{WORDS.join(" ")}</span>}</Page>
      <div className="stack">
        <Code title="halaman.html">
          {way ? WORDS.map((word) => <Line key={word}>{solved && <Tag>&lt;p&gt;</Tag>}{word}{solved && <Tag>&lt;/p&gt;</Tag>}</Line>) : <Line>{WORDS.join(" ")}</Line>}
        </Code>
        <div className="options" role="group" aria-label="Pilih caranya">
          {([["enter", "Tekan Enter di tiap bagian", "kodenya jadi empat baris"], ["tanda", "Kasih tag di tiap bagian", "kayak kemarin: buka, isi, tutup"]] as const).map(([id, name, note], i) => (
            <button type="button" key={id} aria-pressed={way === id} onClick={() => pick(id)}><b>{i + 1}</b><span>{name}<small>{note}</small></span></button>
          ))}
        </div>
      </div>
    </Scene>
  );
}

const DUTY: Step[] = [
  { text: "Jadwal Piket", mark: "h1", think: <>Ini nama seluruh halaman. Berarti <code>h1</code>.</>, no: "Itu nama seluruh halaman, jadi butuh judul utama" },
  { text: "Senin", mark: "h2", think: <>Ini membuka satu bagian, yaitu piket hari Senin. Berarti <code>h2</code>.</>, no: "Senin cuma judul satu bagian" },
  { text: "Raka", mark: "li", think: "Raka salah satu yang piket hari Senin. Jadi dia judul, atau isi daftar?", no: "Raka itu salah satu nama di bawah Senin, jadi isi daftar" },
  { text: "Selasa", mark: "h2", think: "Ini mirip baris yang mana tadi?", no: "Perannya sama seperti Senin, yaitu membuka satu bagian" },
  { text: "Dina", mark: "li", think: "Sekarang coba sendiri.", no: "Dina itu salah satu nama di bawah Selasa" },
  { text: "Moci", mark: "li", think: "Satu lagi.", no: "Moci sama seperti Dina, sama-sama nama yang piket" },
];
export const Together = (props: SceneProps) => (
  <Guided {...props} steps={DUTY} marks={["h1", "h2", "li"]} address="kelas-kucing.contoh" cards={{ h1: 1, h2: 1, li: 2 }}
    done={<p><b>Polanya cuma tiga pertanyaan.</b> Nama seluruh halaman? Pembuka satu bagian? Atau salah satu isinya?</p>} />
);

const RECIPE: [string, Mark, string][] = [
  ["Mi Nolep", "h1", "Itu judul seluruh halaman"],
  ["Bahan", "h2", "Itu judul satu bagian saja"],
  ["Mi instan", "li", "Itu salah satu isi daftar"],
  ["Telur", "li", "Itu salah satu isi daftar"],
  ["Cara masak", "h2", "Itu judul satu bagian saja"],
  ["Rebus airnya", "li", "Itu salah satu isi daftar"],
];
export function NameTheParts(props: SceneProps) {
  const [marks, setMarks] = useState<(Mark | "")[]>(RECIPE.map(() => ""));
  const right = marks.filter((mark, i) => mark === RECIPE[i]![1]).length;
  const solved = right === RECIPE.length, wrong = marks.some((mark, i) => mark && mark !== RECIPE[i]![1]);
  const choose = (i: number, mark: Mark) => {
    if (solved || marks[i] === mark) return;
    setMarks(marks.map((old, k) => (k === i ? mark : old)));
    const [text, good, truth] = RECIPE[i]!;
    if (mark !== good) journal.add({ lesson: LESSON, scene: "kasih-nama", kind: "guess", ok: false, thought: `"${text}" ditandai ${mark}`, truth });
  };
  return (
    <Scene {...props} id="kasih-nama" title="Mana judul, mana isi" solved={solved}
      ask="Kali ini tanpa dituntun. Bungkus daftarnya dipasang otomatis." card={wrong ? 1 : undefined} todo="Pasang [tag] yang cocok di tiap baris."
      say={solved
        ? <p><b>Langsung kebaca.</b> Orang bisa loncat ke bagian yang dia cari. Susunan kayak gini namanya <b>struktur</b>.</p>
        : marks.every(Boolean) ? <p>{right} dari {RECIPE.length} pas. Lihat halamannya: mana yang ukurannya terasa janggal?</p> : <p>{right} dari {RECIPE.length} pas.</p>}
      hints={["Judul seluruh halaman cuma satu.", "\"Bahan\" dan \"Cara masak\" sama-sama membuka satu bagian."]}>
      <Page address="mi-nolep.contoh">
        {RECIPE.map(([text], i) => {
          const mark = marks[i];
          return mark === "h1" ? <h2 className="big" key={text}>{text}</h2> : mark === "h2" ? <p className="mid" key={text}>{text}</p> : mark === "li" ? <p className="dot" key={text}>{text}</p> : <span className="plain" key={text}>{text} </span>;
        })}
      </Page>
      <Code title="halaman.html">
        {RECIPE.map(([text], i) => (
          <Line key={text}>
            <span className="choice" role="group" aria-label={`Tanda untuk: ${text}`}>
              {(["h1", "h2", "li"] as const).map((mark) => <button type="button" key={mark} aria-pressed={marks[i] === mark} onClick={() => choose(i, mark)}>&lt;{mark}&gt;</button>)}
            </span>
            {text}
          </Line>
        ))}
      </Code>
    </Scene>
  );
}

const LISTS = { bahan: ["Telur", "Mi instan", "Cabe"], cara: ["Rebus airnya", "Masukkan mi", "Masukkan telur"] };
type Kind = "ul" | "ol";
/** Dots or numbers. The cat follows whatever the page says. */
export function DotsOrNumbers(props: SceneProps) {
  const [kinds, setKinds] = useState<Record<keyof typeof LISTS, Kind | "">>({ bahan: "", cara: "" });
  const [last, setLast] = useState<ReactNode>(null);
  const solved = kinds.bahan === "ul" && kinds.cara === "ol", missed = kinds.bahan === "ol" || kinds.cara === "ul";
  const choose = (list: keyof typeof LISTS, kind: Kind) => {
    if (solved || kinds[list] === kind) return;
    setKinds({ ...kinds, [list]: kind });
    const ok = (list === "bahan") === (kind === "ul");
    setLast(ok
      ? <p><b>Cocok.</b> {list === "bahan" ? "Belinya mau telur dulu atau cabe dulu, bebas." : "Kucingnya tahu mana yang duluan."}</p>
      : list === "bahan" ? <p>Kucingnya nggak mau beli mi sebelum dapat telur, soalnya telur <b>nomor 1</b>.</p>
      : <p>Tanpa nomor, kucingnya <b>masukin telur duluan</b> ke panci kosong.</p>);
    journal.add({ lesson: LESSON, scene: "titik-nomor", kind: "guess", ok, ...(ok ? {} : { thought: list === "bahan" ? "Daftar bahan pakai nomor" : "Langkah masak cukup pakai titik", truth: list === "bahan" ? "Urutan bahan bebas, jadi cukup ul" : "Urutannya penting, jadi pakai ol" }) });
  };
  return (
    <Scene {...props} id="titik-nomor" title="Titik atau nomor" solved={solved}
      ask="Kucingnya masak persis menurut halaman ini." card={missed ? 3 : undefined} todo={<>Pilih <code>ul</code> atau <code>ol</code> untuk tiap daftar.</>}
      say={<>{last}{solved && <p>Urutannya bebas, pakai <b>ul</b>. Urutannya penting, pakai <b>ol</b>.</p>}</>}
      hints={["Kalau dua isinya ditukar tempat, hasilnya masih benar nggak?"]}>
      <Page address="mi-nolep.contoh">
        {(["bahan", "cara"] as const).map((list) => {
          const kind = kinds[list], List = kind || "ul";
          return <section key={list}><p className="mid">{list === "bahan" ? "Bahan" : "Cara masak"}</p><List className="list" data-kind={kind || "none"}>{LISTS[list].map((item) => <li key={item}>{item}</li>)}</List></section>;
        })}
      </Page>
      <Code title="halaman.html">
        {(["bahan", "cara"] as const).map((list) => (
          <div key={list}>
            <Line>
              <span className="choice" role="group" aria-label={list === "bahan" ? "Daftar bahan" : "Daftar cara masak"}>
                {(["ul", "ol"] as const).map((kind) => <button type="button" key={kind} aria-pressed={kinds[list] === kind} onClick={() => choose(list, kind)}>&lt;{kind}&gt;</button>)}
              </span>
              <span className="dim">{list === "bahan" ? "bahan" : "cara masak"}</span>
            </Line>
            {LISTS[list].map((item) => <Line key={item} indent={1}><Tag>&lt;li&gt;</Tag>{item}<Tag>&lt;/li&gt;</Tag></Line>)}
            {kinds[list] && <Line><Tag>&lt;/{kinds[list]}&gt;</Tag></Line>}
          </div>
        ))}
      </Code>
    </Scene>
  );
}

const has = (doc: Document, tag: string, text: string) => [...doc.querySelectorAll(tag)].some((node) => !node.children.length && node.textContent?.trim().toLowerCase() === text.toLowerCase());
const SUPPLIES = `<h1>Bekal begadang</h1>

<h2>Minuman</h2>
<ul>
  <li>Air putih</li>
  Kopi
</ul>

Camilan
<ul>
  <li>Keripik</li>
</ul>`;
export const TypeTheTags = (props: SceneProps) => (
  <TypeIt {...props} id="ketik-tanda" next="Lanjut" title="Ketik sendiri" address="bekal.contoh" file="halaman.html" start={{ html: SUPPLIES, css: "" }}
    ask={<p>Contohnya sudah ada di baris lain, tinggal ditiru.</p>} todo={<>Ketik tag untuk <b>Kopi</b> dan <b>Camilan</b>.</>}
    goals={(doc) => [["Kopi masuk ke daftar", () => has(doc, "ul > li", "Kopi")], ["Camilan jadi judul bagian", () => has(doc, "h2", "Camilan")], ["Yang lain tetap rapi", () => has(doc, "h1", "Bekal begadang") && has(doc, "h2", "Minuman") && has(doc, "ul > li", "Air putih") && has(doc, "ul > li", "Keripik")]]}
    done={<p><b>Itu <Istilah word="HTML" /> ketikanmu sendiri.</b> Buka, isi, tutup. Selalu begitu.</p>}
    hints={["Lihat baris Air putih. Ada tag di depan dan di belakangnya.", "Buat Kopi: <li>Kopi</li>", "Buat Camilan: <h2>Camilan</h2>"]} />
);

const ASKED: Question[] = [
  { ask: "Tag untuk judul seluruh halaman?", answer: "h1", fact: "judul seluruh halaman", card: 1 },
  { ask: "Tag untuk tiap isi daftar?", answer: "li", fact: "tiap isi daftar", card: 2 },
  { ask: "Langkah yang urutannya penting dibungkus apa?", answer: "ol", fact: "daftar yang urutannya penting", card: 3 },
  { ask: "Tag untuk judul satu bagian?", answer: "h2", fact: "judul satu bagian", card: 1 },
  { ask: "Belanjaan yang urutannya bebas dibungkus apa?", answer: "ul", fact: "daftar yang urutannya bebas", card: 3 },
];
export const Remember = (props: SceneProps) => <Recall {...props} asked={ASKED} />;
