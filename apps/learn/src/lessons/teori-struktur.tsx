import { useState } from "react";
import { Tag } from "../toys/Code";
import { type Card, Try } from "./Teori";

const SHOES = ["Pakai kaus kaki", "Pakai sepatu"], GROCERIES = ["Sabun", "Beras"];
function Swap() {
  const [swapped, setSwapped] = useState(false);
  const order = (list: string[]) => (swapped ? [...list].reverse() : list);
  return (
    <div className="try">
      <div className="screen-page pair" aria-live="polite">
        <section><p className="mid">Belanjaan</p><ul className="list">{order(GROCERIES).map((one) => <li key={one}>{one}</li>)}</ul>{swapped && <p className="verdict-note" data-ok="true">Masih benar</p>}</section>
        <section><p className="mid">Mau pergi</p><ol className="list">{order(SHOES).map((one) => <li key={one}>{one}</li>)}</ol>{swapped && <p className="verdict-note">Jadi salah</p>}</section>
      </div>
      <div className="choices"><button type="button" aria-pressed={swapped} onClick={() => setSwapped(!swapped)}>Tukar urutannya</button></div>
    </div>
  );
}

export const structureCards: Card[] = [
  {
    name: "Browser butuh tag",
    text: "Buat [browser], turun baris (Enter) di kode biasanya cuma dianggap spasi. Biar punya baris sendiri, bungkus tulisannya dengan [tag].",
    code: <><Tag>&lt;p&gt;</Tag>Telur<Tag>&lt;/p&gt;</Tag></>,
    rule: "Buka, isi, tutup. Penutupnya pakai garis miring.",
    Demo: () => <Try label="Pakai tag atau tidak" options={[["tanpa", "Tanpa tag"], ["pakai", "Pakai <p>"]]}>{(way) => (way === "tanpa" ? <p>Beras Telur Sabun</p> : ["Beras", "Telur", "Sabun"].map((one) => <p key={one}>{one}</p>))}</Try>,
  },
  {
    name: "Judul ada tingkatnya",
    text: <>Judul utama halaman pakai <code>h1</code>, sebaiknya satu saja. Judul tiap bagian pakai <code>h2</code>. Kalau bagian itu dibagi lagi, lanjut ke <code>h3</code>.</>,
    code: <><Tag>&lt;h1&gt;</Tag>Lomba 17an<Tag>&lt;/h1&gt;</Tag>{"\n"}<Tag>&lt;h2&gt;</Tag>Balap karung<Tag>&lt;/h2&gt;</Tag></>,
    rule: <><code>h1</code> untuk seluruh halaman, <code>h2</code> untuk satu bagian. Jangan loncat tingkat.</>,
    Demo: () => <Try label="Tag untuk Balap karung" options={[["p", "Balap karung pakai <p>"], ["h2", "Pakai <h2>"]]}>{(tag) => <><p className="big">Lomba 17an</p><p className={tag === "h2" ? "mid" : undefined}>Balap karung</p><p>Mulai jam 8 di lapangan.</p></>}</Try>,
  },
  {
    name: "Daftar ada bungkusnya",
    text: <>Tiap isi daftar pakai <code>li</code>. Semuanya lalu dibungkus <code>ul</code> kalau mau titik, atau <code>ol</code> kalau mau nomor.</>,
    code: <><Tag>&lt;ul&gt;</Tag>{"\n  "}<Tag>&lt;li&gt;</Tag>Sabun<Tag>&lt;/li&gt;</Tag>{"\n  "}<Tag>&lt;li&gt;</Tag>Beras<Tag>&lt;/li&gt;</Tag>{"\n"}<Tag>&lt;/ul&gt;</Tag></>,
    rule: <><code>li</code> itu isinya, <code>ul</code> dan <code>ol</code> bungkusnya.</>,
    Demo: () => <Try label="Bungkus daftarnya" options={[["ul", "Bungkus <ul>"], ["ol", "Bungkus <ol>"]]}>{(List) => <><p className="mid">Belanjaan</p><List className="list">{["Sabun", "Beras", "Telur"].map((one) => <li key={one}>{one}</li>)}</List></>}</Try>,
  },
  {
    name: "Titik atau nomor?",
    text: "Bayangkan urutannya ditukar. Kalau artinya tetap benar, cukup titik. Kalau jadi salah, berarti butuh nomor.",
    code: <>urutan bebas   <Tag>&lt;ul&gt;</Tag>{"\n"}urutan penting <Tag>&lt;ol&gt;</Tag></>,
    rule: "Ragu? Tukar dulu urutannya di kepala.",
    Demo: Swap,
  },
];
