import { useState } from "react";
import { Istilah } from "../Istilah";
import cat from "../../../landing/src/assets/plates/mascot.avif";
import { Made, Parsed } from "../learning/Made";
import { journal } from "../lib/journal";
import { Code, Line, Tag } from "../toys/Code";
import { Page } from "../toys/Page";
import { Guided } from "./Bareng";
import { Recall } from "./Ingat";
import { Scene, type SceneProps } from "./Scene";
import { firstQuestions } from "./teori-isi";
import css from "./isi.module.css";

const LESSON = "isi";
const RAKA = { name: "Raka", story: "Suka mancing dan nonton bola.", photo: 0 };
const PHOTOS = ["kucing-ngoding", "kucing-bingung", "kucing-senang", "kucing-keren"];
const photo = (i: number) => ({ backgroundImage: `url(${cat})`, backgroundPosition: `${(i % 2) * 100}% ${Math.floor(i / 2) * 100}%` });

type Part = "judul" | "cerita" | "foto";
const MAKES: Record<Part, string> = { judul: "tulisan besar", cerita: "ceritanya", foto: "fotonya" };

/** Guess first: every tap shows what that line really makes. */
export function FindTitle(props: SceneProps) {
  const [picked, setPicked] = useState<Part | null>(null);
  const solved = picked === "judul";
  const pick = (part: Part) => {
    if (solved) return;
    setPicked(part);
    journal.add({ lesson: LESSON, scene: "cari-judul", kind: "guess", ok: part === "judul", ...(part === "judul" ? {} : { thought: `Baris ${part} bikin tulisan besar`, truth: `Baris itu bikin ${MAKES[part]}` }) });
  };
  const line = (part: Part, code: React.ReactNode) => (
    <button type="button" className={picked === part ? "line hot" : "line"} aria-pressed={picked === part} onClick={() => pick(part)}>{code}</button>
  );
  return (
    <Scene {...props} miss={!!picked && !solved} id="cari-judul" title="Ini halaman Raka" ask="Yang putih halamannya, yang hitam kodenya." todo="Ketuk baris kode yang bikin tulisan paling besar." solved={solved}
      say={picked && (solved ? <p><b>Kena.</b> Baris itu yang bikin tulisan besar.</p> : <p>Baris itu bikin <b>{MAKES[picked]}</b>. Lihat yang nyala di halamannya, lalu coba baris lain.</p>)}
      hints={["Cari nama \"Raka\" di kodenya."]}>
      <Page address="raka.contoh">
        <Made by="img" on={picked === "foto"}><div className={css.photo} style={photo(RAKA.photo)} role="img" aria-label="Foto kucing sedang ngoding" /></Made>
        <Made by="h1" on={picked === "judul"}><h2 className="big">{RAKA.name}</h2></Made>
        <Made by="p" on={picked === "cerita"}><p>{RAKA.story}</p></Made>
      </Page>
      <Code title="halaman.html">
        {line("foto", <><Tag>&lt;img src="</Tag>{PHOTOS[0]}.png<Tag>"&gt;</Tag></>)}
        {line("judul", <><Tag>&lt;h1&gt;</Tag>{RAKA.name}<Tag>&lt;/h1&gt;</Tag></>)}
        {line("cerita", <><Tag>&lt;p&gt;</Tag>{RAKA.story}<Tag>&lt;/p&gt;</Tag></>)}
      </Code>
    </Scene>
  );
}

/** The page becomes the learner's own. Page and code edit the same words. */
export function MakeItYours(props: SceneProps) {
  const [name, setName] = useState(RAKA.name);
  const [story, setStory] = useState(RAKA.story);
  const [pose, setPose] = useState(RAKA.photo);
  const [hot, setHot] = useState<Part | null>(null);
  const goals: [string, boolean][] = [
    ["Judulnya punyamu", !!name.trim() && name.trim() !== RAKA.name],
    ["Ceritanya punyamu", !!story.trim() && story.trim() !== RAKA.story],
    ["Fotonya ganti", pose !== RAKA.photo],
  ];
  const solved = goals.every(([, done]) => done);
  const watch = (part: Part) => ({ onFocus: () => setHot(part), onBlur: () => setHot(null) });
  return (
    <Scene {...props} id="jadi-punyamu" title="Rebut halamannya" ask="Mulai sekarang halaman Raka jadi punyamu. Ubah dari halaman atau dari kode, sama saja." todo="Ganti nama, cerita, dan fotonya." solved={solved}
      say={<><ul className="goals">{goals.map(([goal, done]) => <li key={goal} data-done={done}>{goal}</li>)}</ul>{solved && <p>Di kode, foto pakai <code>img</code>, dan nama <Istilah word="file" />-nya ditulis di <code>src</code>.</p>}</>}
      hints={["Ketuk tulisan \"Raka\" di halamannya, lalu ketik namamu.", "Fotonya diganti dengan mengetuk foto itu."]} next="Ini punyaku">
      <Page address={`${name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "kamu"}.contoh`}>
        <Made by="img" on={hot === "foto"}><button type="button" className={css.photo} style={photo(pose)} aria-label={`Ganti foto. Sekarang ${PHOTOS[pose]}`} {...watch("foto")} onClick={() => setPose((pose + 1) % 4)} /></Made>
        <Made by="h1" on={hot === "judul"}><input className="big" aria-label="Judul di halaman" value={name} maxLength={28} {...watch("judul")} onChange={(event) => setName(event.target.value)} /></Made>
        <Made by="p" on={hot === "cerita"}><textarea aria-label="Cerita di halaman" rows={2} value={story} maxLength={110} {...watch("cerita")} onChange={(event) => setStory(event.target.value)} /></Made>
      </Page>
      <Code title="halaman.html">
        <Line hot={hot === "foto"}>
          <Tag>&lt;img src="</Tag>
          <select aria-label="Nama file foto di kode" value={pose} {...watch("foto")} onChange={(event) => setPose(Number(event.target.value))}>{PHOTOS.map((file, i) => <option key={file} value={i}>{file}.png</option>)}</select>
          <Tag>"&gt;</Tag>
        </Line>
        <Line hot={hot === "judul"}><Tag>&lt;h1&gt;</Tag><input aria-label="Judul di kode" value={name} maxLength={28} {...watch("judul")} onChange={(event) => setName(event.target.value)} /><Tag>&lt;/h1&gt;</Tag></Line>
        <Line hot={hot === "cerita"}><Tag>&lt;p&gt;</Tag><textarea aria-label="Cerita di kode" rows={2} value={story} maxLength={110} {...watch("cerita")} onChange={(event) => setStory(event.target.value)} /><Tag>&lt;/p&gt;</Tag></Line>
      </Code>
    </Scene>
  );
}

const SHOP = ["Warung Bu Sri", "<p>Buka jam 6 pagi.</p>", "<p>Nasi uduk, gorengan, kopi.</p>"];
/** The closing tag is lost. The page below is what a browser really does with each repair. */
export function CloseIt(props: SceneProps) {
  const [slot, setSlot] = useState<number | null>(null);
  const solved = slot === 0;
  const html = `<h1>${SHOP.map((part, i) => part + (i === slot ? "</h1>" : "")).join("")}`;
  const place = (i: number) => {
    if (solved) return;
    setSlot(i);
    journal.add({ lesson: LESSON, scene: "penutup-hilang", kind: "guess", ok: i === 0, ...(i === 0 ? {} : { thought: `Judul ditutup setelah baris ${i + 1}`, truth: "Semua yang ada sebelum penutup ikut jadi judul" }) });
  };
  return (
    <Scene {...props} card={slot !== null && !solved ? 1 : undefined} id="penutup-hilang" title="Semuanya jadi teriak" ask="Bu Sri lupa menutup judulnya." todo={<>Taruh <code>&lt;/h1&gt;</code> di tempat judulnya harus selesai.</>} solved={solved}
      say={slot !== null && (solved
        ? <p><b>Nah.</b> <code>&lt;h1&gt;</code> artinya "mulai judul", <code>&lt;/h1&gt;</code> artinya "judulnya sampai sini". Itu tag, dan bahasanya <Istilah word="HTML" />.</p>
        : <p>Yang ada <b>sebelum</b> penutup masih ikut teriak. Coba taruh lebih awal.</p>)}
      hints={["Judul halamannya cuma nama warungnya."]}>
      <Page address="warung-bu-sri.contoh"><Parsed html={html} /></Page>
      <Code title="warung.html">
        {SHOP.map((part, i) => (
          <Line key={part} hot={slot === i}>
            {i === 0 ? <><Tag>&lt;h1&gt;</Tag>{part}</> : <><Tag>&lt;p&gt;</Tag>{part.slice(3, -4)}<Tag>&lt;/p&gt;</Tag></>}
            <button type="button" className={slot === i ? "slot here" : "slot"} aria-pressed={slot === i} aria-label={`${slot === i ? "</h1>" : "taruh sini"}, setelah baris ${i + 1}`} onClick={() => place(i)}>{slot === i ? "</h1>" : "taruh sini"}</button>
          </Line>
        ))}
      </Code>
    </Scene>
  );
}

const NOTICE = ["Terakhir kelihatan dekat warnet.", "KUCING HILANG", "Namanya Moci, bulunya abu-abu."];
/** A new page with no hints: this one decides whether the skill counts. */
export function MissingCat(props: SceneProps) {
  const [tags, setTags] = useState<("" | "h1" | "p")[]>(["", "", ""]);
  /** The line chosen last, shown on both sides. */
  const [hot, setHot] = useState<number | null>(null);
  const solved = tags[1] === "h1" && tags[0] === "p" && tags[2] === "p";
  const full = tags.every(Boolean);
  const choose = (i: number, tag: "h1" | "p") => {
    if (solved) return;
    const next = tags.map((old, k) => (k === i ? tag : old));
    setTags(next);
    setHot(i);
    const right = (i === 1) === (tag === "h1");
    if (!right) journal.add({ lesson: LESSON, scene: "kucing-hilang", kind: "guess", ok: false, thought: `"${NOTICE[i]}" ditandai ${tag}`, truth: i === 1 ? "Itu judul utamanya" : "Itu kalimat biasa" });
  };
  return (
    <Scene {...props} id="kucing-hilang" title="Sekarang sendiri" ask="Semua tulisannya sama, jadi nggak ada yang melirik. Kali ini tanpa colekan." todo={<>Pilih <code>h1</code> atau <code>p</code> untuk tiap baris.</>} solved={solved} card={full && !solved ? 2 : undefined}
      say={full && (solved ? <p><b>Moci bisa ketemu.</b> Orang langsung tahu ini soal apa, walau judulnya bukan di baris pertama.</p> : <p>Coba lihat halamannya dari jauh. Yang paling kelihatan harusnya apa?</p>)}>
      <Page address="papan-rt.contoh">
        {NOTICE.map((text, i) => (tags[i] ? <Made by={tags[i]} on={hot === i} key={text}>{tags[i] === "h1" ? <h2 className="big">{text}</h2> : <p>{text}</p>}</Made> : <span className="plain" key={text}>{text} </span>))}
      </Page>
      <Code title="pengumuman.html">
        {NOTICE.map((text, i) => (
          <Line key={text} hot={hot === i}>
            <span className="choice" role="group" aria-label={`Tanda untuk: ${text}`}>
              {(["h1", "p"] as const).map((tag) => <button type="button" key={tag} aria-pressed={tags[i] === tag} onClick={() => choose(i, tag)}>&lt;{tag}&gt;</button>)}
            </span>
            {text}{tags[i] && <Tag>&lt;/{tags[i]}&gt;</Tag>}
          </Line>
        ))}
      </Code>
    </Scene>
  );
}

export const FirstTogether = (props: SceneProps) => (
  <Guided {...props} marks={["h1", "p"]} address="warnet-pak-dar.contoh" cards={{ h1: 2, p: 2 }}
    steps={[
      { text: "Warnet Pak Dar", mark: "h1", think: <>Ini nama tempatnya, hal pertama yang dicari orang. Berarti <code>h1</code>.</>, no: "Ini nama halamannya, jadi harus paling menonjol" },
      { text: "Buka sampai jam 10 malam.", mark: "p", think: <>Ini kalimat keterangan. Berarti <code>p</code>.</>, no: "Ini cuma keterangan, judulnya sudah ada di atas" },
      { text: "Dilarang tidur di kursi.", mark: "p", think: "Kalau yang ini: nama halamannya, atau keterangan?", no: "Ini aturan warnetnya, jadi kalimat biasa" },
      { text: "Bawa uang pas, ya.", mark: "p", think: "Satu lagi, coba sendiri.", no: "Ini juga kalimat biasa" },
    ]}
    done={<p><b>Cukup satu pertanyaan.</b> Ini nama halamannya, atau keterangannya?</p>} />
);
export const FirstRecall = (props: SceneProps) => <Recall {...props} asked={firstQuestions} />;
