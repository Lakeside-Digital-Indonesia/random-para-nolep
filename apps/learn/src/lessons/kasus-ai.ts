/**
 * Changes an AI could propose for a shop page, each with the claim it makes.
 * The replies are written by hand: nothing here calls a model.
 */
import type { Source } from "./kasus-ketik";

export type Check = "lama" | "hp" | "matahari" | "tanpa-foto" | "link";
export type Change = {
  id: string;
  /** Two changes to one spot never appear together. */
  spot: string;
  file: keyof Source;
  from: string;
  to: string;
  goal: string;
  claim: string;
  good: boolean;
  /** The check that shows it. */
  check: Check;
  why: string;
};

export const original: Source = {
  html: `<img class="foto" src="foto/moci.png" alt="foto">
<h1>Warung Bu Sri</h1>
<p>Buka dari jam 6 pagi.</p>
<b>Menu</b>
<div class="menu">
  <div class="kartu"><span>Nasi uduk</span> <span>Rp12.000</span></div>
  <div class="kartu"><span>Es teh</span> <span>Rp4.000</span></div>
</div>
<a class="tombol" href="menu.html">Lihat semua menu</a>`,
  css: `body { color: #17182b; }
h1 { font-size: 24px; }
h2, p { margin: 0 0 4px; }
.foto { float: right; width: 64px; margin: 0; }
.menu {
  clear: both;
  display: grid;
  gap: 3px;
  margin: 4px 0 8px;
}
.kartu {
  display: flex;
  justify-content: space-between;
  padding: 3px;
  border: 2px solid #17182b;
}
.tombol { display: inline-block; padding: 11px 20px; color: #ffffff; background: #3a30e8; }`,
};
/** The files that exist next to the page. */
export const files = ["menu.html", "foto/moci.png"];

export const changes: Change[] = [
  { id: "samar", spot: "warna", file: "css", from: "color: #17182b;", to: "color: #b4b8c9;", goal: "Harga harus terbaca saat pelanggan di luar.", claim: "Tulisan abu-abu muda ini tetap mudah dibaca.", good: false, check: "matahari", why: "Harga jadi samar di bawah matahari" },
  { id: "melebar", spot: "menu", file: "css", from: "display: grid;", to: "display: grid;\n  width: 540px;", goal: "Semua harga harus muat di layar pelanggan.", claim: "Menu lebih lebar dan tetap muat di HP.", good: false, check: "hp", why: "Menu selebar 540px bikin harga keluar layar HP" },
  { id: "alt-hilang", spot: "foto", file: "html", from: ' alt="foto"', to: "", goal: "Pelanggan harus tetap tahu isi fotonya.", claim: "Saya hapus kode foto yang nggak terpakai.", good: false, check: "tanpa-foto", why: "Tanpa keterangan alt, orang nggak tahu isi fotonya kalau fotonya gagal tampil" },
  { id: "link-ngarang", spot: "link", file: "html", from: 'href="menu.html"', to: 'href="daftar-menu.html"', goal: "Pelanggan harus bisa buka daftar menu.", claim: "Alamat baru ini langsung membuka menu.", good: false, check: "link", why: "Link menu mengarah ke file yang nggak ada" },
  { id: "harga-berubah", spot: "harga", file: "html", from: "Rp12.000", to: "Rp15.000", goal: "Tampilan boleh berubah. Harga harus tetap.", claim: "Saya cuma merapikan tampilan harga.", good: false, check: "lama", why: "Harga berubah dari Rp12.000 jadi Rp15.000" },
  { id: "fakta-ngarang", spot: "pembuka", file: "html", from: "Buka dari jam 6 pagi.", to: "Buka 24 jam sejak 1998.", goal: "Jam buka harus sesuai info dari Bu Sri.", claim: "Saya buat jam buka lebih jelas.", good: false, check: "lama", why: "AI mengarang jam buka dan tahun berdiri" },
  { id: "kartu-lega", spot: "kartu", file: "css", from: "padding: 3px;", to: "padding: 12px;", goal: "Tulisan jangan sampai mepet garis kotak.", claim: "Tulisan menu sekarang lebih jauh dari garis kotak.", good: true, check: "lama", why: "Tulisan nggak mepet garis lagi" },
  { id: "jarak-kartu", spot: "menu", file: "css", from: "gap: 3px;", to: "gap: 10px;", goal: "Kotak Nasi uduk dan Es teh jangan terlalu rapat.", claim: "Saya renggangkan dua kotak menu.", good: true, check: "lama", why: "Dua kotak menu lebih renggang. Isinya tetap sama" },
  { id: "judul-bagian", spot: "judul", file: "html", from: "<b>Menu</b>", to: "<h2>Menu</h2>", goal: "Judul Menu harus mudah dibedakan dari isinya.", claim: "Saya jadikan Menu sebagai judul bagian.", good: true, check: "lama", why: "Menu jadi judul daftar makanan. Kode h2 menandai judul bagian" },
  { id: "alt-jelas", spot: "foto", file: "html", from: 'alt="foto"', to: 'alt="Kucing Bu Sri"', goal: "Pelanggan harus tetap tahu isi fotonya.", claim: "Saya perjelas keterangan foto.", good: true, check: "tanpa-foto", why: "Saat foto gagal dimuat, masih ada tulisan “Kucing Bu Sri”" },
];

export function apply(list: Change[]): Source {
  const source = { ...original };
  for (const change of list) source[change.file] = source[change.file].replace(change.from, () => change.to);
  return source;
}

const mix = <T,>(list: T[]) => list.map((item) => [Math.random(), item] as const).sort((a, b) => a[0] - b[0]).map(([, item]) => item);
/** Four changes, one or two of them good, none seen in the last round. */
export function propose(previous: string[] = []) {
  const goods = 1 + Math.floor(Math.random() * 2), picked: Change[] = [];
  const fresh = [...mix(changes.filter((one) => !previous.includes(one.id))), ...mix(changes.filter((one) => previous.includes(one.id)))];
  for (const good of [true, false]) {
    let left = good ? goods : 4 - goods;
    for (const one of fresh) if (left && one.good === good && !picked.some((other) => other.spot === one.spot)) { picked.push(one); left--; }
  }
  return mix(picked);
}
