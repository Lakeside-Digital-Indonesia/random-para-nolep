import { Istilah } from "../Istilah";
import { Tag } from "../toys/Code";
import { Icon } from "../toys/Icon";
import { Path } from "../toys/Path";
import type { Question } from "./Ingat";
import type { Turn } from "./Langkah";
import { type Card, Try } from "./Teori";

const Found = ({ steps, ok }: { steps: string[]; ok: boolean }) => <><ol className="list">{steps.map((one) => <li key={one}>{one}</li>)}</ol><p className="verdict-note" data-ok={ok || undefined}>{ok ? "Ketemu" : "Nggak ketemu"}</p></>;

export const addressCards: Card[] = [
  {
    name: "Halaman cuma simpan alamat",
    text: "Fotonya nggak ada di dalam halaman. Yang ditulis di kode cuma alamatnya, lalu [browser] yang mengambilkan.",
    code: <><Tag>&lt;img src="</Tag>kopi.png<Tag>"&gt;</Tag></>,
    rule: "Foto hilang? Cek alamatnya dulu.",
    Demo: () => <Try label="Letak file kopi.png" options={[["sini", "File di sebelah halaman"], ["pindah", "File dipindah ke folder"]]}>{(where) => <><p className="mini-code">src="kopi.png"</p><Found ok={where === "sini"} steps={["Lihat di sebelah halaman", "Cari kopi.png"]} /></>}</Try>,
  },
  {
    name: "Garis miring artinya masuk",
    text: <>Alamat dibaca dari kiri. Tiap garis miring berarti masuk ke <Istilah word="folder" /> yang namanya ditulis sebelum garis itu. Kebalikannya <code>../</code>, artinya keluar satu folder.</>,
    code: <>gambar/kopi.png</>,
    rule: "Sebelum garis miring itu folder. Yang paling akhir itu filenya.",
    Demo: () => <Try label="Alamat" options={[["a", "kopi.png"], ["b", "gambar/\u200bkopi.png"], ["c", "gambar/es/\u200bteh.png"]]}>{(path) => <Found ok steps={path === "a" ? ["Cari kopi.png"] : path === "b" ? ["Masuk folder gambar", "Cari kopi.png"] : ["Masuk folder gambar", "Masuk folder es", "Cari teh.png"]} />}</Try>,
  },
  {
    name: "Harus sama persis",
    text: "Huruf besar, huruf kecil, dan akhiran setelah titik (.png atau .jpg) harus sama persis. Di banyak server, Kopi.png dan kopi.png itu dua file yang beda.",
    code: <>nama file   kopi.png{"\n"}di kode     kopi.png</>,
    rule: "Paling aman, semua nama file pakai huruf kecil.",
    Demo: () => <Try label="Yang ditulis di kode" options={[["kopi.png", "kopi.png"], ["Kopi.png", "Kopi.png"], ["kopi.jpg", "kopi.jpg"]]}>{(name) => <><p>File yang ada: <b>kopi.png</b></p><p className="mini-code">src="{name}"</p><p className="verdict-note" data-ok={name === "kopi.png" || undefined}>{name === "kopi.png" ? "Ketemu" : "Nggak ketemu"}</p></>}</Try>,
  },
  {
    name: "src, href, dan alt",
    text: <><code>src</code> alamat foto, <code>href</code> alamat link. <code>alt</code> muncul waktu fotonya gagal terbuka, dan dibacakan ke orang yang nggak bisa melihatnya.</>,
    code: <><Tag>&lt;img src="</Tag>kopi.png<Tag>" alt="</Tag>Segelas kopi susu<Tag>"&gt;</Tag>{"\n"}<Tag>&lt;a href="</Tag>harga.html<Tag>"&gt;</Tag>Harga<Tag>&lt;/a&gt;</Tag></>,
    rule: <><code>alt</code> menceritakan isi fotonya, bukan nama filenya.</>,
    Demo: () => <Try label="Keadaan foto" options={[["buka", "Fotonya terbuka"], ["gagal", "Fotonya gagal"]]}>{(state) => (state === "buka" ? <img className="real" src="/foto/moci.png" alt="Moci berkacamata" width="110" height="110" /> : <div className="lost small">Moci berkacamata</div>)}</Try>,
  },
];

const ROUTES = ["kamar/depan.png", "kamar/depan.png", "harga.html", "kamar/atas/balkon.png", "Kamar/depan.png"];
export const addressTurns: Turn[] = [
  { think: "Sebelum garis miring itu nama folder. Berarti buka folder kamar.", ask: "Apa yang dibuka duluan?", options: ["Folder kamar", "File depan.png"], answer: 0, no: "depan.png ada di dalam folder kamar, jadi foldernya dibuka dulu", card: 1 },
  { think: "Sekarang kamu sudah di dalam folder kamar. Sisa alamatnya tinggal nama file.", ask: "Apa yang diambil?", options: ["Folder atas", "File depan.png"], answer: 1, no: "Alamatnya menyebut depan.png, bukan atas", card: 1 },
  { think: "Alamat ini nggak punya garis miring.", ask: "Carinya di mana?", options: ["Di dalam folder kamar", "Di sebelah halaman"], answer: 1, no: "Nggak ada garis miring berarti nggak ada folder yang dibuka", card: 1 },
  { think: "Hitung garis miringnya.", ask: "Berapa folder yang dibuka?", options: ["Satu", "Dua", "Tiga"], answer: 1, no: "Ada dua garis miring, jadi ada dua folder", card: 1 },
  { think: "Bandingkan dengan nama foldernya, huruf demi huruf.", ask: "Alamat ini aman dipakai?", options: ["Aman", "Nggak aman"], answer: 1, no: "Foldernya bernama kamar, tapi di alamat ditulis Kamar", card: 2 },
];
export const addressView = (at: number) => (
  <>
    <p className="address">{at < ROUTES.length ? <Path parts={ROUTES[at]!.split("/")} walked={at === 1 ? ["kamar"] : []} /> : "Semua alamat terbaca"}</p>
    <ul className="disk" aria-label="Isi web kos">
      <li><Icon kind="page" />halaman.html</li>
      <li><Icon kind="page" />harga.html</li>
      <li><Icon kind="open" /><b>kamar</b><ul><li><Icon kind="photo" />depan.png</li><li><Icon kind="open" /><b>atas</b><ul><li><Icon kind="photo" />balkon.png</li></ul></li></ul></li>
    </ul>
  </>
);
export const addressQuestions: Question[] = [
  { ask: "Nama sebelum garis miring itu apa?", answer: "folder", fact: "nama sebelum garis miring", card: 1 },
  { ask: "Alamat foto ditulis di mana?", answer: "src", fact: "alamat foto", card: 3 },
  { ask: "Keterangan waktu foto gagal terbuka?", answer: "alt", fact: "keterangan foto", card: 3 },
  { ask: "Alamat link ditulis di mana?", answer: "href", fact: "alamat link", card: 3 },
  { ask: "Kode waktu file-nya nggak ada?", answer: "404", fact: "filenya nggak ada", card: 0 },
];
