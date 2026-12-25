/**
 * The exams that close a part of the skill tree, and their cases. Each case is
 * a page with one thing wrong. It is judged by the page that comes out, so any
 * repair that works is right. To add a case, add one entry to `cases`.
 */
import { at } from "../toys/at";

export const PHONE = 320, LAPTOP = 640, ASKED = 6, FORGIVEN = 1;

/** By the id of the part. Only parts whose skills are all made can have one. */
export const exams: Record<string, { name: string; skills: string[] }> = {
  "isi-halaman": { name: "Isi halaman", skills: ["isi", "struktur", "alamat"] },
  tampilan: { name: "Tampilan", skills: ["jarak", "layar"] },
};
/** Where an exam lives in the journal and in the address. */
export const examId = (part: string) => `ujian-${part}`;
export const examOf = (skill: string) => Object.keys(exams).find((part) => exams[part]!.skills.includes(skill));

export type Case = {
  id: string; skill: string; address: string; file: "halaman.html" | "gaya.css";
  start: { html: string; css: string };
  /** One way to repair it. For the tests; players are judged by `ok`. */
  fixed: string;
  /** What a visitor says. Names the symptom, never the line. */
  symptom: string;
  /** What was really wrong, told at the end. */
  truth: string;
  /** Known facts needed to repair it, such as which files exist. */
  given?: string;
  /** Shows a switch between a phone and a laptop. */
  sizes?: boolean;
  ok: (doc: Document) => boolean;
};

const all = (doc: Document, selector: string) => [...doc.querySelectorAll<HTMLElement>(selector)];
const words = (node?: Element | null) => node?.textContent?.replace(/\s+/g, " ").trim() ?? "";
const texts = (doc: Document, selector: string) => all(doc, selector).map(words).join("|");
/** Whether these are all the texts under this selector, in this order. */
const exactly = (doc: Document, selector: string, ...want: string[]) => texts(doc, selector) === want.join("|");
const box = (node: Element) => node.getBoundingClientRect();
const between = (value: number, low: number, high: number) => value >= low && value <= high;

const page = (id: string, skill: string, address: string, broken: string, fixed: string, symptom: string, truth: string, ok: Case["ok"], given?: string): Case =>
  ({ id, skill, address, file: "halaman.html", start: { html: broken, css: "" }, fixed, symptom, truth, ok, ...(given && { given }) });
const style = (id: string, skill: string, address: string, html: string, css: string, from: string, to: string, symptom: string, truth: string, ok: Case["ok"]): Case =>
  ({ id, skill, address, file: "gaya.css", start: { html, css: css.replace(from, () => to) }, fixed: css, symptom, truth, ok, ...(skill === "layar" && { sizes: true }) });

const FILES = "File yang ada: foto/moci.png dan menu.html.";
const photo = (doc: Document) => doc.querySelector("img");
const seen = (doc: Document) => !!photo(doc)?.naturalWidth;
const link = (doc: Document) => doc.querySelector("a")?.getAttribute("href")?.trim().replace(/^\.\//, "");

const cards = (names: string[]) => `<h1>Menu hari ini</h1>\n<div class="rak">\n${names.map((name) => `  <div class="kartu"><b>${name}</b></div>`).join("\n")}\n</div>\n<p class="catatan">Pesan sebelum jam 9.</p>`;
const SPACED = `.rak {
  display: grid;
  gap: 12px;
}
.kartu {
  padding: 14px;
  background: #cfd5ff;
}
.catatan {
  margin: 16px 0;
  background: #ffd3f6;
}`;
/** How far the words are from each edge of their card. */
const inner = (doc: Document) => all(doc, ".kartu").flatMap((card) => { const a = box(card), b = box(card.querySelector("b")!); return [b.left - a.left, b.top - a.top, a.bottom - b.bottom]; });
const rows = (doc: Document) => all(doc, ".kartu").map(box);

const TRIP = `<h1>Trip Dieng</h1>\n<div class="foto">Foto kawah</div>\n<div class="daftar">\n  <div class="kartu">Jaket</div>\n  <div class="kartu">Senter</div>\n  <div class="kartu">Sarung</div>\n</div>\n<p class="info">Kumpul jam 4 pagi di depan warung, jangan telat.</p>`;
const WIDE = `.foto {
  width: 100%;
  height: 80px;
  background: #ffd3f6;
}
.daftar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.kartu {
  flex: 0 0 150px;
  padding: 14px;
  background: #cfd5ff;
}
.info {
  max-width: 480px;
  background: #e6e9fb;
}`;
const fits = (doc: Document, selector: string, least: number) => at(doc, PHONE, () => all(doc, selector).every((node) => box(node).right <= PHONE && box(node).width >= least));
const inRow = (doc: Document) => at(doc, LAPTOP, () => new Set(rows(doc).map((one) => Math.round(one.top))).size === 1 && rows(doc).every((one) => one.right <= LAPTOP));
/** Everything holds at both ends, so one repair cannot break another part. */
const roomy = (doc: Document) => fits(doc, ".foto", 200) && fits(doc, ".kartu", 60) && fits(doc, ".info", 180) && inRow(doc);

export const cases: Case[] = [
  page("isi-tutup", "isi", "warung-bu-sri.contoh", "<h1>Warung Bu Sri\n<p>Buka dari jam 6 pagi.</p>\n<p>Diantar 15 menit.</p>", "<h1>Warung Bu Sri</h1>\n<p>Buka dari jam 6 pagi.</p>\n<p>Diantar 15 menit.</p>",
    "Satu halaman kok teriak semua?", "Penutup </h1> hilang, jadi semua di bawahnya ikut jadi judul", (doc) => exactly(doc, "h1", "Warung Bu Sri") && exactly(doc, "p", "Buka dari jam 6 pagi.", "Diantar 15 menit.") && !doc.querySelector("h1 p")),
  page("isi-miring", "isi", "motor-pak-jo.contoh", "<h1>Motor Pak Jo<h1>\n<p>Servis santai, hasil rapi.</p>\n<p>Hari Minggu libur.</p>", "<h1>Motor Pak Jo</h1>\n<p>Servis santai, hasil rapi.</p>\n<p>Hari Minggu libur.</p>",
    "Tulisannya gede semua sampai bawah.", "Penutupnya ditulis <h1>, garis miringnya ketinggalan", (doc) => exactly(doc, "h1", "Motor Pak Jo") && exactly(doc, "p", "Servis santai, hasil rapi.", "Hari Minggu libur.") && !doc.querySelector("h1 p")),
  page("isi-tenggelam", "isi", "kos-kucing.contoh", "<p>Kos Kucing</p>\n<p>Titip kucing, tidurnya nyenyak.</p>", "<h1>Kos Kucing</h1>\n<p>Titip kucing, tidurnya nyenyak.</p>",
    "Ini tempat apa? Namanya nggak kelihatan.", "Nama tempatnya ditandai <p>, padahal itu judul halaman", (doc) => exactly(doc, "h1", "Kos Kucing") && exactly(doc, "p", "Titip kucing, tidurnya nyenyak.")),
  page("isi-dua-judul", "isi", "laundry-kilat.contoh", "<h1>Laundry Kilat</h1>\n<p>Sehari jadi.</p>\n<h1>Tutup jam 8 malam.</h1>", "<h1>Laundry Kilat</h1>\n<p>Sehari jadi.</p>\n<p>Tutup jam 8 malam.</p>",
    "Kok judulnya ada dua?", "Kalimat jam tutup ditandai <h1>, padahal itu kalimat biasa", (doc) => exactly(doc, "h1", "Laundry Kilat") && exactly(doc, "p", "Sehari jadi.", "Tutup jam 8 malam.")),

  page("struktur-numpuk", "struktur", "belanja.contoh", "<h1>Belanja besok</h1>\n<ul>\n  Beras\n  Telur\n  Sabun\n</ul>", "<h1>Belanja besok</h1>\n<ul>\n  <li>Beras</li>\n  <li>Telur</li>\n  <li>Sabun</li>\n</ul>",
    "Belanjaannya numpuk jadi satu baris.", "Isi daftarnya nggak dibungkus <li>", (doc) => exactly(doc, "ul > li", "Beras", "Telur", "Sabun") && exactly(doc, "ul", "Beras Telur Sabun") ),
  page("struktur-urutan", "struktur", "mie-tengah-malam.contoh", "<h1>Mi tengah malam</h1>\n<ul>\n  <li>Rebus air</li>\n  <li>Masukkan mi</li>\n  <li>Tuang bumbu</li>\n</ul>", "<h1>Mi tengah malam</h1>\n<ol>\n  <li>Rebus air</li>\n  <li>Masukkan mi</li>\n  <li>Tuang bumbu</li>\n</ol>",
    "Ini langkah masak, tapi kok nggak ada nomornya?", "Langkah yang berurutan dibungkus <ul>, harusnya <ol>", (doc) => exactly(doc, "ol > li", "Rebus air", "Masukkan mi", "Tuang bumbu") && !doc.querySelector("ul")),
  page("struktur-bagian", "struktur", "bekal.contoh", "<h1>Bekal kemah</h1>\n<h2>Makanan</h2>\n<p>Roti dan pisang.</p>\n<p>Obat</p>\n<p>Minyak kayu putih.</p>", "<h1>Bekal kemah</h1>\n<h2>Makanan</h2>\n<p>Roti dan pisang.</p>\n<h2>Obat</h2>\n<p>Minyak kayu putih.</p>",
    "Bagian obatnya mulai dari mana, sih?", "Judul bagian Obat ditandai <p>, harusnya <h2>", (doc) => exactly(doc, "h1", "Bekal kemah") && exactly(doc, "h2", "Makanan", "Obat") && exactly(doc, "p", "Roti dan pisang.", "Minyak kayu putih.")),
  page("struktur-tingkat", "struktur", "jadwal.contoh", "<h1>Jadwal piket</h1>\n<h1>Senin</h1>\n<p>Raka dan Dini.</p>\n<h2>Selasa</h2>\n<p>Moci sendirian.</p>", "<h1>Jadwal piket</h1>\n<h2>Senin</h2>\n<p>Raka dan Dini.</p>\n<h2>Selasa</h2>\n<p>Moci sendirian.</p>",
    "Senin kok sepenting judul halamannya?", "Senin ditandai <h1>, padahal cuma judul satu bagian", (doc) => exactly(doc, "h1", "Jadwal piket") && exactly(doc, "h2", "Senin", "Selasa")),

  page("alamat-folder", "alamat", "moci.contoh", '<h1>Moci</h1>\n<img src="moci.png" alt="Kucing putih rebahan">\n<a href="menu.html">Lihat menu</a>', '<h1>Moci</h1>\n<img src="foto/moci.png" alt="Kucing putih rebahan">\n<a href="menu.html">Lihat menu</a>',
    "Fotonya nggak muncul.", "Fotonya ada di dalam folder foto, tapi alamatnya nggak menyebut foldernya", (doc) => seen(doc) && link(doc) === "menu.html", FILES),
  page("alamat-akhiran", "alamat", "rumah-moci.contoh", '<h1>Rumah Moci</h1>\n<img src="foto/moci.jpg" alt="Moci di teras">\n<a href="menu.html">Lihat menu</a>', '<h1>Rumah Moci</h1>\n<img src="foto/moci.png" alt="Moci di teras">\n<a href="menu.html">Lihat menu</a>',
    "Gambarnya cuma kotak kosong.", "Nama filenya moci.png, tapi ditulis moci.jpg", (doc) => seen(doc) && link(doc) === "menu.html", FILES),
  page("alamat-link", "alamat", "kedai-moci.contoh", '<h1>Kedai Moci</h1>\n<img src="foto/moci.png" alt="Moci jaga kasir">\n<a href="menu.htm">Lihat menu</a>', '<h1>Kedai Moci</h1>\n<img src="foto/moci.png" alt="Moci jaga kasir">\n<a href="menu.html">Lihat menu</a>',
    "Aku pencet Lihat menu, malah halaman kosong.", "File tujuannya menu.html, tapi ditulis menu.htm", (doc) => seen(doc) && link(doc) === "menu.html", FILES),
  page("alamat-alt", "alamat", "album-moci.contoh", '<h1>Album Moci</h1>\n<img src="foto/moci.png" alt="">\n<a href="menu.html">Lihat menu</a>', '<h1>Album Moci</h1>\n<img src="foto/moci.png" alt="Moci tidur siang">\n<a href="menu.html">Lihat menu</a>',
    "HP-ku membacakan isi layar, aku nggak bisa melihat. Itu foto apa, ya?", "alt fotonya kosong, jadi nggak ada yang bisa dibacakan", (doc) => { const alt = photo(doc)?.alt.trim() ?? ""; return seen(doc) && alt.length >= 6 && /\s/.test(alt) && !/\.(png|jpg)/i.test(alt); }, FILES),

  style("jarak-nempel", "jarak", "warteg.contoh", cards(["Nasi rames", "Es jeruk"]), SPACED, "padding: 14px;", "padding: 0;", "Tulisannya nempel ke tepi kotak.", "padding kartunya 0", (doc) => inner(doc).every((far) => between(far, 8, 32))),
  style("jarak-gembung", "jarak", "katering.contoh", cards(["Paket hemat", "Paket kenyang"]), SPACED, "padding: 14px;", "padding: 70px;", "Kotaknya gembung, isinya cuma dua kata.", "padding kartunya kebesaran", (doc) => inner(doc).every((far) => between(far, 8, 32))),
  style("jarak-dempet", "jarak", "gorengan.contoh", cards(["Tahu isi", "Pisang goreng", "Bakwan"]), SPACED, "gap: 12px;", "gap: 0;", "Menunya dempet kayak angkot.", "gap antar kartu 0", (doc) => rows(doc).every((one, i, list) => !i || between(one.top - list[i - 1]!.bottom, 6, 36))),
  style("jarak-catatan", "jarak", "bubur.contoh", cards(["Bubur ayam", "Sate usus"]), SPACED, "margin: 16px 0;", "margin: 0;", "Kotak pink di bawah nempel ke menunya.", "margin catatannya 0, jadi kotaknya nggak minggir", (doc) => between(box(doc.querySelector(".catatan")!).top - box(doc.querySelector(".rak")!).bottom, 6, 48)),

  style("layar-foto", "layar", "dieng.contoh", TRIP, WIDE, "width: 100%;", "width: 600px;", "Di HP, fotonya keluar layar.", "Lebar fotonya dipatok 600px, padahal layar HP lebih sempit", roomy),
  style("layar-turun", "layar", "trip-dieng.contoh", TRIP, WIDE, "  flex-wrap: wrap;\n", "", "Di HP, barang bawaannya kepotong di kanan.", "Kartunya nggak boleh ganti baris, karena flex-wrap: wrap nggak ada", roomy),
  style("layar-numpuk", "layar", "kawah.contoh", TRIP, WIDE, "  display: flex;\n", "", "Di laptop, kartunya numpuk ke bawah semua.", "Bungkusnya nggak pakai display: flex, jadi kartunya nggak berjajar", (doc) => roomy(doc)),
  style("layar-info", "layar", "sunrise.contoh", TRIP, WIDE, "max-width: 480px;", "width: 480px;", "Di HP, aku harus geser-geser buat baca infonya.", "Lebar infonya dipatok 480px. max-width membuatnya boleh mengecil", roomy),
];

const shuffle = <T,>(list: readonly T[]) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [out[i], out[k]] = [out[k]!, out[i]!]; }
  return out;
};
/** The same number from every skill. Cases from the last attempt come back only when the bank runs out. */
export function draw(part: string, previous: string[] = []) {
  const { skills } = exams[part]!, each = ASKED / skills.length;
  return shuffle(skills.flatMap((skill) => {
    const own = shuffle(cases.filter((one) => one.skill === skill));
    return [...own.filter((one) => !previous.includes(one.id)), ...own.filter((one) => previous.includes(one.id))].slice(0, each);
  }));
}
export const isEnough = (right: number) => right >= ASKED - FORGIVEN;
