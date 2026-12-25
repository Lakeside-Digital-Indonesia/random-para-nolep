import type { CSSProperties } from "react";
import { Tag } from "../toys/Code";
import type { Question } from "./Ingat";
import type { Turn } from "./Langkah";
import { type Card, Try } from "./Teori";
import css from "./teori-jarak.module.css";

const Box = ({ children, style }: { children: string; style?: CSSProperties }) => <div className={css.box} style={style}>{children}</div>;

export const spaceCards: Card[] = [
  {
    name: "Semua itu kotak",
    text: "Buat [browser], tiap bagian halaman itu kotak, walau garisnya nggak kelihatan. Isinya ditulis di [HTML]. Jarak, ukuran, dan warnanya diatur di file lain, pakai [CSS].",
    code: <><Tag>.kartu</Tag> {"{"} padding: 16px; {"}"}</>,
    rule: "Bacanya: kartu, jarak dalamnya 16 [px].",
    Demo: () => <Try label="Garis kotak" options={[["biasa", "Halaman biasa"], ["garis", "Tampilkan kotaknya"]]}>{(way) => <div className={way === "garis" ? css.xray : undefined}><p className="big">Lagu Moci</p><p>Diputar tiap hujan.</p></div>}</Try>,
  },
  {
    name: "padding, di dalam",
    text: <><code>padding</code> itu jarak antara isi dan tepi kotaknya sendiri. Kalau ditambah, kotaknya ikut lebih lega.</>,
    code: <>padding: 18px;</>,
    rule: "Isi nempel ke tepi kotak? Tambah padding.",
    Demo: () => <Try label="padding" options={[["0", "padding 0"], ["18", "padding 18px"]]}>{(size) => <Box style={{ padding: Number(size) }}>Hujan Sore</Box>}</Try>,
  },
  {
    name: "margin, di luar",
    text: <><code>margin</code> mendorong kotaknya menjauh dari yang ada di sekitarnya. Jarak di dalam kotaknya nggak ikut berubah.</>,
    code: <>margin: 22px;</>,
    rule: "Kotaknya yang harus minggir? Pakai margin.",
    Demo: () => <Try label="margin" options={[["0", "margin 0"], ["22", "margin 22px"]]}>{(size) => <div className={css.ground}><Box style={{ margin: Number(size) }}>Hujan Sore</Box></div>}</Try>,
  },
  {
    name: "gap, di antara",
    text: <><code>gap</code> memberi jarak yang sama di antara kotak. Ditulis di bungkusnya, dan bungkusnya diatur dulu, misalnya pakai <code>display: grid</code> yang menyusun isinya rapi.</>,
    code: <><Tag>.daftar</Tag> {"{"} display: grid; gap: 14px; {"}"}</>,
    rule: "Antar kotak dempet? Tambah gap di bungkusnya.",
    Demo: () => <Try label="gap" options={[["0", "gap 0"], ["14", "gap 14px"]]}>{(size) => <div style={{ display: "grid", gap: Number(size) }}><Box>Hujan Sore</Box><Box>Kopi Dingin</Box><Box>Warnet Tutup</Box></div>}</Try>,
  },
];

const KINDS = ["padding", "margin", "gap"];
export const spaceTurns: Turn[] = [
  { think: "Judul lagunya nempel ke tepi kotaknya sendiri. Berarti jarak di dalam, yaitu padding.", ask: "Apa yang ditambah?", options: KINDS, answer: 0, no: "Yang sempit itu ruang di dalam kotaknya", card: 1 },
  { think: "Sekarang isi kotaknya lega, tapi antar kotaknya dempet.", ask: "Apa yang ditambah?", options: KINDS, answer: 2, no: "Yang dempet itu ruang di antara kotak yang berjajar", card: 3 },
  { think: "Seluruh daftarnya nempel ke pinggir halaman. Siapa yang harus minggir?", ask: "Apa yang ditambah?", options: KINDS, answer: 1, no: "Daftarnya yang harus menjauh dari sekitarnya", card: 2 },
  { think: "Terakhir, tombol Putar terlalu tipis buat dipencet.", ask: "Apa yang ditambah?", options: KINDS, answer: 0, no: "Tombolnya yang harus lebih tebal, jadi jarak di dalamnya", card: 1 },
];
export const spaceView = (at: number) => (
  <div className={css.page}>
    <div style={{ display: "grid", gap: at > 1 ? 10 : 0, margin: at > 2 ? 16 : 0 }}>{["Hujan Sore", "Kopi Dingin", "Warnet Tutup"].map((name) => <Box key={name} style={{ padding: at > 0 ? 9 : 0 }}>{name}</Box>)}</div>
    <span className={css.play} style={{ padding: at > 3 ? "11px 24px" : "0 4px", marginLeft: at > 2 ? 16 : 0 }}>Putar</span>
  </div>
);
export const spaceQuestions: Question[] = [
  { ask: "Jarak antara isi dan tepi kotaknya?", answer: "padding", fact: "jarak di dalam kotak", card: 1 },
  { ask: "Jarak di antara kotak yang berjajar?", answer: "gap", fact: "jarak di antara kotak", card: 3 },
  { ask: "Jarak yang mendorong kotak menjauh?", answer: "margin", fact: "jarak di luar kotak", card: 2 },
  { ask: "Bahasa untuk mengatur tampilan?", answer: "css", fact: "bahasa untuk mengatur tampilan", card: 0 },
];
