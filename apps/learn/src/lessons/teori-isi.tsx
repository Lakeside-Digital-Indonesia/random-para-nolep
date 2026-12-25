import { Istilah } from "../Istilah";
import { Tag } from "../toys/Code";
import type { Question } from "./Ingat";
import { type Card, Try } from "./Teori";

export const firstCards: Card[] = [
  {
    name: "Halaman dan kodenya",
    text: "Yang dilihat orang itu halamannya. Yang ditulis pembuatnya itu kodenya. Kalau kodenya berubah, halamannya ikut berubah.",
    code: <><Tag>&lt;p&gt;</Tag>Halo, aku Moci.<Tag>&lt;/p&gt;</Tag></>,
    rule: "Mau mengubah halaman? Ubah kodenya.",
    Demo: () => <Try label="Ganti nama di kode" options={[["Moci", "Tulis Moci"], ["Bimo", "Ganti jadi Bimo"]]}>{(name) => <><p className="mini-code">&lt;p&gt;Halo, aku {name}.&lt;/p&gt;</p><p>Halo, aku {name}.</p></>}</Try>,
  },
  {
    name: "Tag itu bungkus",
    text: <>Isi dibungkus pembuka dan penutup. Pembuka dan penutup ini namanya <Istilah word="tag" />. Kalau penutupnya hilang, <Istilah word="browser" /> nggak tahu isinya selesai di mana.</>,
    code: <><Tag>&lt;h1&gt;</Tag>Toko Moci<Tag>&lt;/h1&gt;</Tag></>,
    rule: "Penutup sama dengan pembuka, cuma ada garis miring setelah tanda <.",
    Demo: () => <Try label="Penutup judul" options={[["ada", "Ada penutup"], ["hilang", "Penutupnya hilang"]]}>{(way) => <><p className="big">Toko Moci</p><p className={way === "hilang" ? "big" : undefined}>Jual ikan segar.</p></>}</Try>,
  },
  {
    name: "Judul dan kalimat",
    text: <><code>h1</code> dipakai untuk judul utama. <code>p</code> dipakai untuk kalimat biasa, dari kata paragraf.</>,
    code: <><Tag>&lt;h1&gt;</Tag>Toko Moci<Tag>&lt;/h1&gt;</Tag>{"\n"}<Tag>&lt;p&gt;</Tag>Jual ikan segar.<Tag>&lt;/p&gt;</Tag></>,
    rule: <>Sebaiknya satu halaman punya satu <code>h1</code> saja.</>,
    Demo: () => <Try label="Tag untuk Toko Moci" options={[["p", "Toko Moci pakai <p>"], ["h1", "Pakai <h1>"]]}>{(tag) => <><p className={tag === "h1" ? "big" : undefined}>Toko Moci</p><p>Jual ikan segar.</p></>}</Try>,
  },
  {
    name: "Foto beda sendiri",
    text: <>Foto pakai <code>img</code>. Dia nggak membungkus tulisan, jadi nggak perlu penutup. Nama <Istilah word="file" /> fotonya, misalnya moci.png, ditulis di <code>src</code>.</>,
    code: <><Tag>&lt;img src="</Tag>moci.png<Tag>"&gt;</Tag></>,
    rule: <>Nama file di <code>src</code> harus sama persis.</>,
    Demo: () => <Try label="Nama file foto" options={[["moci.png", "moci.png"], ["mocl.png", "Salah ketik: mocl.png"]]}>{(file) => (file === "moci.png" ? <img className="real" src="/foto/moci.png" alt="Moci, kucing putih berkacamata" width="110" height="110" /> : <div className="lost small">Foto nggak ketemu</div>)}</Try>,
  },
];

export const firstQuestions: Question[] = [
  { ask: "Tag untuk judul utama?", answer: "h1", fact: "judul utama", card: 2 },
  { ask: "Tanda apa yang cuma ada di penutup?", answer: "/", fact: "garis miring di penutup", card: 1 },
  { ask: "Tag untuk foto?", answer: "img", fact: "foto, tanpa penutup", card: 3 },
  { ask: "Tag untuk kalimat biasa?", answer: "p", fact: "kalimat biasa", card: 2 },
  { ask: "Nama file foto ditulis di mana?", answer: "src", fact: "tempat nama file foto", card: 3 },
];
