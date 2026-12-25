/**
 * Cases for the typed level. The page is real HTML and CSS, and a damage is a
 * change to that text. Repairs are judged by measuring the page they produce,
 * so any fix that works is accepted, not only the original line.
 */
import type { Area, Shop } from "./kasus";

export type Source = { html: string; css: string };
export const healthySource = (shop: Shop): Source => ({
  html: `<h1>${shop.name}</h1>
<p>${shop.intro}</p>
<img class="foto" src="kucing.png" alt="Kucing penjaga">

<div class="menu">
${shop.items.map(([name, price]) => `  <div class="kartu"><b>${name}</b> <span>${price}</span></div>`).join("\n")}
</div>

<div class="barisan">
  <button class="tombol">${shop.yes}</button>
  <button class="tombol">${shop.no}</button>
</div>
<p>${shop.note}</p>`,
  css: `body { color: #17182b; }
.foto { width: 96px; }
.menu { display: grid; gap: 12px; }
.kartu {
  display: flex;
  justify-content: space-between;
  padding: 14px;
  border: 2px solid #17182b;
}
.barisan { display: flex; gap: 12px; }
.tombol {
  padding: 13px 26px;
  color: #ffffff;
  background: #3a30e8;
}`,
});

export type TypedDamage = {
  id: string;
  /** Two damages on one spot never appear together. */
  spot: string;
  area: Area;
  file: keyof Source;
  from: (shop: Shop) => string;
  to: (shop: Shop) => string;
  symptom: string;
  truth: string;
};
const swap = (id: string, spot: string, area: Area, file: keyof Source, from: TypedDamage["from"] | string, to: TypedDamage["to"] | string, symptom: string, truth: string): TypedDamage =>
  ({ id, spot, area, file, from: typeof from === "string" ? () => from : from, to: typeof to === "string" ? () => to : to, symptom, truth });

export const typedDamages: TypedDamage[] = [
  swap("judul-tanpa-tutup", "judul", "tulisan", "html", (s) => `${s.name}</h1>`, (s) => s.name, "Satu halaman kok teriak semua?", "Penutup </h1> hilang"),
  swap("judul-tutup-salah", "judul", "tulisan", "html", (s) => `${s.name}</h1>`, (s) => `${s.name}<h1>`, "Tulisannya gede semua sampai bawah.", "Penutupnya ditulis <h1>, garis miringnya ketinggalan"),
  swap("judul-jadi-p", "judul", "tulisan", "html", (s) => `<h1>${s.name}</h1>`, (s) => `<p>${s.name}</p>`, "Ini toko apa? Namanya nggak kelihatan.", "Nama toko ditandai <p>, bukan <h1>"),
  swap("pembuka-disembunyikan", "pembuka", "tulisan", "html", (s) => `<p>${s.intro}</p>`, (s) => `<!-- <p>${s.intro}</p> -->`, "Kalimat di bawah nama tokonya ke mana?", "Kalimat pembuka dibungkus <!-- -->, catatan yang sengaja nggak ditampilkan di halaman"),
  swap("catatan-teriak", "catatan", "tulisan", "html", (s) => `<p>${s.note}</p>`, (s) => `<h1>${s.note}</h1>`, "Catatan kecilnya malah paling heboh.", "Catatan bawah ditandai <h1>, padahal bukan judul"),
  swap("foto-salah-nama", "foto", "tulisan", "html", 'src="kucing.png"', 'src="kucing.jpg"', "Fotonya nggak muncul.", "Nama filenya kucing.png, tapi ditulis kucing.jpg"),
  swap("foto-salah-ketik", "foto", "tulisan", "html", 'src="kucing.png"', 'scr="kucing.png"', "Fotonya kosong.", "src salah ketik jadi scr"),
  swap("foto-tanpa-alt", "foto", "tulisan", "html", ' alt="Kucing penjaga"', "", "HP-ku membacakan isi layar, aku nggak bisa melihat. Itu foto apa?", "Fotonya nggak punya alt, jadi nggak bisa dibacakan"),
  swap("foto-raksasa", "ukuran-foto", "tulisan", "css", "width: 96px;", "width: 960px;", "Kucingnya segede rumah.", "Lebar foto 960px, kelebihan satu angka"),
  swap("tulisan-hilang", "warna", "tulisan", "css", "body { color: #17182b; }", "body { color: #f1f1f6; }", "Tulisannya nyaris nggak kelihatan.", "Warna tulisannya hampir sama dengan latarnya"),
  swap("menu-beda-nama", "menu-html", "menu", "html", 'class="menu"', 'class="menuu"', "Menunya dempet kayak angkot.", 'class di HTML tertulis "menuu", padahal di CSS tertulis .menu. Harus sama persis'),
  swap("kartu-beda-nama", "kartu-html", "menu", "html", (s) => `<div class="kartu"><b>${s.items[0]![0]}`, (s) => `<div class="kertu"><b>${s.items[0]![0]}`, "Menu paling atas kok beda sendiri?", 'class di HTML tertulis "kertu", padahal di CSS tertulis .kartu. Harus sama persis'),
  swap("menu-tanpa-titik", "menu-css", "menu", "css", ".menu {", "menu {", "Menunya saling nempel.", "Di CSS, nama class dari HTML diawali titik: .menu, bukan menu"),
  swap("gap-tanpa-px", "menu-css", "menu", "css", "display: grid; gap: 12px;", "display: grid; gap: 12;", "Antar menu nggak ada jaraknya.", "gap: 12 kurang px, harusnya 12px"),
  swap("kartu-sama-dengan", "kartu-css", "menu", "css", "padding: 14px;", "padding = 14px;", "Tulisan di menunya kejepit.", "Di CSS, nama dan nilainya dipisah titik dua (:), bukan sama dengan (=)"),
  swap("kartu-gembung", "kartu-css", "menu", "css", "padding: 14px;", "padding: 44px;", "Menunya gembung, capek scroll-nya.", "padding kartunya kebesaran"),
  swap("harga-nempel", "kartu-css", "menu", "css", "space-between", "space-betwen", "Harganya nempel sama nama menunya.", "space-between salah ketik"),
  swap("kutip-bolong", "tombol-html", "tombol", "html", '<div class="barisan">', '<div class="barisan>', "Tombolnya kurang satu.", 'Tanda kutip penutup di class="barisan" hilang, jadi baris berikutnya ikut ketelan'),
  swap("tombol-tanpa-kelas", "tombol-html", "tombol", "html", (s) => `<button class="tombol">${s.no}`, (s) => `<button>${s.no}`, "Tombol keduanya kok beda?", 'Tombol kedua nggak punya class="tombol"'),
  swap("barisan-hilang", "barisan-css", "tombol", "css", "display: flex; gap: 12px;", "display: none; gap: 12px;", "Mau pesan, tapi nggak ada tombolnya.", "display: none menyembunyikan seluruh barisan tombol"),
  swap("tombol-dempet", "barisan-css", "tombol", "css", "display: flex; gap: 12px;", "display: flex; gap: 0;", "Mau kiri, kepencet kanan.", "gap antar tombol 0"),
  swap("tombol-kecil", "tombol-css", "tombol", "css", "padding: 13px 26px;", "padding: 1px 26px;", "Tombolnya gepeng, susah dipencet.", "Angka pertama padding untuk atas-bawah, dan isinya cuma 1px"),
  swap("titik-koma", "tombol-css", "tombol", "css", "padding: 13px 26px;", "padding: 13px 26px", "Tombolnya mendadak aneh.", "Titik koma (;) di ujung baris hilang, jadi baris itu dan baris sesudahnya nggak terbaca"),
  swap("tombol-samar", "tombol-css", "tombol", "css", "color: #ffffff;", "color: #3a30e8;", "Tombolnya nggak ada tulisannya?", "Warna tulisan tombol sama dengan latarnya"),
  swap("latar-salah-ketik", "tombol-css", "tombol", "css", "background: #3a30e8;", "backgruond: #3a30e8;", "Tulisan di tombolnya pudar banget.", "background salah ketik, jadi latarnya nggak terpasang"),
  swap("kurung-hilang", "kartu-css", "tombol", "css", "border: 2px solid #17182b;\n}", "border: 2px solid #17182b;", "Semua tombolnya rusak bareng.", "Kurung tutup } di .kartu hilang, jadi aturan di bawahnya ikut kacau"),
];

export function damage(shop: Shop, picked: TypedDamage[]): Source {
  const source = healthySource(shop);
  for (const one of picked) source[one.file] = source[one.file].replace(one.from(shop), () => one.to(shop));
  return source;
}

/** Whether the original line is back. A commented-out line still contains it, so that is ruled out too. */
export function isRestored(source: Source, one: TypedDamage, shop: Shop) {
  const text = source[one.file], from = one.from(shop), to = one.to(shop);
  return text.includes(from) && !(to.includes(from) && text.includes(to));
}

const rgb = (color: string) => (color.match(/[\d.]+/g) ?? []).map(Number);
const light = (color: number[]) => {
  const [r = 0, g = 0, b = 0] = color.slice(0, 3).map((c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
function readable(node: Element) {
  const view = node.ownerDocument.defaultView!;
  let back = [255, 255, 255];
  for (let at: Element | null = node; at; at = at.parentElement) {
    const color = rgb(view.getComputedStyle(at).backgroundColor);
    if (color.length === 3 || color[3] === 1) { back = color; break; }
  }
  const a = light(rgb(view.getComputedStyle(node).color)), b = light(back);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5;
}

/** Looks at the page like a visitor would. Returns what bothers them, per area. */
export function judge(doc: Document, shop: Shop): Partial<Record<Area, string>> {
  const saying = (text: string) => [...doc.body.querySelectorAll("*")].find((node) => !node.children.length && node.textContent?.trim() === text);
  const shown = (node?: Element | null): node is Element => !!node && node.getBoundingClientRect().height > 0;
  const bad: Partial<Record<Area, string>> = {};

  const titles = doc.querySelectorAll("h1"), intro = saying(shop.intro), note = saying(shop.note), photo = doc.querySelector("img");
  if (titles.length !== 1 || titles[0]!.textContent?.trim() !== shop.name) bad.tulisan = "tulisannya";
  else if (![titles[0], intro, note].every((node) => shown(node) && readable(node))) bad.tulisan = "tulisannya";
  else if (!photo?.naturalWidth || !photo.alt.trim() || photo.getBoundingClientRect().right > doc.documentElement.clientWidth) bad.tulisan = "fotonya";

  const cards = shop.items.map(([name, price]) => ({ name: saying(name), price: saying(price) }));
  const boxes = cards.map(({ name, price }) => {
    if (!shown(name) || !shown(price) || name.parentElement !== price.parentElement) return null;
    const box = name.parentElement!.getBoundingClientRect(), a = name.getBoundingClientRect(), b = price.getBoundingClientRect();
    const inside = a.left - box.left, end = box.right - b.right;
    return inside >= 8 && inside <= 30 && end >= 8 && end <= 30 && readable(name) ? box : null;
  });
  if (!boxes.every((box, i) => box && (!i || (boxes[i - 1] && box.top - boxes[i - 1]!.bottom >= 6 && box.top - boxes[i - 1]!.bottom <= 32)))) bad.menu = "menunya";

  const pair = [shop.yes, shop.no].map((name) => [...doc.querySelectorAll("button")].find((node) => node.textContent?.trim() === name));
  if (!pair.every(shown)) bad.tombol = "tombolnya";
  else {
    const [a, b] = pair.map((node) => node!.getBoundingClientRect()) as [DOMRect, DOMRect];
    const apart = Math.max(b.left - a.right, b.top - a.bottom);
    const off = [a, b].find((box) => box.height < 44 || box.height > 70);
    if (off) bad.tombol = `tombolnya (tingginya ${Math.round(off.height)}px, enaknya 44 sampai 70px)`;
    else if (apart < 8 || apart > 34 || new Set(pair.map((node) => doc.defaultView!.getComputedStyle(node!).backgroundColor)).size > 1 || !pair.every((node) => readable(node!))) bad.tombol = "tombolnya";
  }
  return bad;
}
