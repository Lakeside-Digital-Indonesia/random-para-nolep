import type { CSSProperties } from "react";
import { Istilah } from "../Istilah";
import { Tag } from "../toys/Code";
import { Mini } from "../toys/Mini";
import type { Question } from "./Ingat";
import type { Turn } from "./Langkah";
import { type Card, Try } from "./Teori";
import css from "./teori-layar.module.css";

const Row = ({ style }: { style: CSSProperties }) => <div className={css.row} style={style}>{["Tiket", "Peta", "Jadwal"].map((name) => <span key={name}>{name}</span>)}</div>;

export const screenCards: Card[] = [
  {
    name: "Layar orang beda-beda",
    text: "Satu halaman dibuka dari HP, tablet, dan laptop. Kodenya sama, tempatnya yang beda lebar.",
    code: <>Kira-kira:{"\n"}HP       360px{"\n"}Laptop   1000px lebih</>,
    rule: "Sebelum bilang selesai, lihat juga di layar kecil.",
    Demo: () => <Try label="Layar" options={[["laptop", "Di laptop"], ["hp", "Di HP"]]}>{(on) => <Mini wide={on === "laptop"}><p><b>Konser Kucing</b></p><p>Malam Minggu di lapangan RT.</p></Mini>}</Try>,
  },
  {
    name: "Angka mati, angka ikut",
    text: <><Istilah word="px" /> itu ukuran tetap, nggak peduli layarnya sebesar apa. <code>%</code> ikut lebar tempatnya.</>,
    code: <>width: 260px;   tetap{"\n"}width: 100%;    ikut tempatnya</>,
    rule: "Ada yang keluar layar? Mulai cari dari lebar yang dipatok px.",
    Demo: () => <Try label="Lebar poster" options={[["260px", "width: 260px"], ["100%", "width: 100%"]]}>{(width) => <Mini><div className={css.poster} style={{ width }}>Poster</div></Mini>}</Try>,
  },
  {
    name: "Berjajar pakai flex",
    text: <>Kotak biasanya tumpuk ke bawah. Tulis <code>display: flex</code> (<Istilah word="flex" />) di bungkusnya supaya isinya berjajar ke samping.</>,
    code: <><Tag>.tombol</Tag> {"{"} display: flex; {"}"}</>,
    rule: "flex ditulis di bungkusnya, bukan di isinya.",
    Demo: () => <Try label="display" options={[["block", "block (tumpuk)"], ["flex", "flex (berjajar)"]]}>{(display) => <Mini wide><Row style={{ display }} /></Mini>}</Try>,
  },
  {
    name: "Nggak muat? Boleh turun",
    text: <>Isi flex bisa maksa sebaris sampai keluar layar. <code>flex-wrap: wrap</code> membolehkan yang nggak muat turun ke bawah.</>,
    code: <>display: flex;{"\n"}flex-wrap: wrap;</>,
    rule: "wrap artinya boleh ganti baris.",
    Demo: () => <Try label="flex-wrap" options={[["nowrap", "nowrap"], ["wrap", "wrap"]]}>{(flexWrap) => <Mini><Row style={{ display: "flex", flexWrap }} /></Mini>}</Try>,
  },
];

export const screenTurns: Turn[] = [
  { think: "Posternya keluar dari layar HP, karena lebarnya dipatok 260px. Dia harus ikut lebar tempatnya.", ask: "Lebarnya diganti apa?", options: ["width: 300px", "width: 100%"], answer: 1, no: "300px juga angka mati, malah makin lebar", card: 1 },
  { think: "Sekarang lihat di laptop. Tiga tombolnya tumpuk ke bawah, padahal tempatnya lega.", ask: "Apa yang bikin berjajar?", options: ["display: flex", "width: 100%"], answer: 0, no: "width mengatur lebar, bukan susunannya", card: 2 },
  { think: "Balik ke HP. Tombolnya sekarang maksa sebaris.", ask: "Apa yang ditambah?", options: ["flex-wrap: nowrap", "flex-wrap: wrap"], answer: 1, no: "nowrap artinya nggak boleh turun baris", card: 3 },
  { think: "Di HP sudah rapi.", ask: "Terus ngapain?", options: ["Langsung selesai", "Cek lagi di laptop"], answer: 1, no: "Perubahan buat HP bisa merusak tampilan laptop", card: 0 },
];
export const screenView = (at: number) => (
  <div className="screen-page">
    <Mini wide={at === 1 || at > 3}><p><b>Konser Kucing</b></p><div className={css.poster} style={{ width: at > 0 ? "100%" : 260 }}>Poster</div><Row style={at > 1 ? { display: "flex", flexWrap: at > 2 ? "wrap" : "nowrap" } : {}} /></Mini>
  </div>
);
export const screenQuestions: Question[] = [
  { ask: "Tanda ukuran yang ikut lebar tempatnya?", answer: "%", fact: "ikut lebar tempatnya", card: 1 },
  { ask: "Biar isinya berjajar, display: apa?", answer: "flex", fact: "bikin isi berjajar", card: 2 },
  { ask: "Singkatan ukuran yang selalu tetap?", answer: "px", fact: "ukuran tetap", card: 1 },
  { ask: "Biar boleh turun baris, flex-wrap: apa?", answer: "wrap", fact: "boleh turun baris", card: 3 },
];
