/**
 * The case bank: shops, and the ways their pages break.
 * To add a case, add one entry to `damages`; the workshop picks from the list.
 */
export type Mark = "h1" | "p";
export type Site = {
  title: Mark;
  /** False when the closing </h1> is gone and everything after it turns into title. */
  closed: boolean;
  intro: Mark;
  note: Mark;
  menuGap: number;
  cardPadding: number;
  buttonsGap: number;
  buttonPadding: number;
};
export type Spot = "title" | "intro" | "note" | "menuGap" | "cardPadding" | "buttonsGap" | "buttonPadding";
export type Area = "tulisan" | "menu" | "tombol";

export const healthy: Site = { title: "h1", closed: true, intro: "p", note: "p", menuGap: 12, cardPadding: 14, buttonsGap: 12, buttonPadding: 13 };

const between = (value: number, low: number, high: number) => value >= low && value <= high;
/** What counts as fine. Ranges, because there is no single right distance. */
export const fine: Record<Spot, { area: Area; ok: (site: Site) => boolean }> = {
  title: { area: "tulisan", ok: (site) => site.title === "h1" && site.closed },
  intro: { area: "tulisan", ok: (site) => site.intro === "p" },
  note: { area: "tulisan", ok: (site) => site.note === "p" },
  menuGap: { area: "menu", ok: (site) => between(site.menuGap, 6, 28) },
  cardPadding: { area: "menu", ok: (site) => between(site.cardPadding, 8, 26) },
  buttonsGap: { area: "tombol", ok: (site) => between(site.buttonsGap, 8, 32) },
  buttonPadding: { area: "tombol", ok: (site) => between(site.buttonPadding, 12, 23) },
};
export const isFixed = (site: Site) => Object.values(fine).every((spot) => spot.ok(site));

export type Damage = {
  id: string;
  spot: Spot;
  change: Partial<Site>;
  /** What a visitor would say. Names the symptom, never the line. */
  symptom: string;
  /** What was really wrong, for the notes. */
  truth: string;
};
export const damages: Damage[] = [
  { id: "penutup-hilang", spot: "title", change: { closed: false }, symptom: "Satu halaman kok teriak semua?", truth: "Penutup </h1> hilang, jadi semua di bawahnya ikut jadi judul" },
  { id: "judul-biasa", spot: "title", change: { title: "p" }, symptom: "Ini toko apa? Namanya nggak kelihatan.", truth: "Judulnya ditandai <p>, jadi sama kayak kalimat biasa" },
  { id: "pembuka-teriak", spot: "intro", change: { intro: "h1" }, symptom: "Judulnya kok dua?", truth: "Kalimat pembuka ditandai <h1>, padahal bukan judul" },
  { id: "catatan-teriak", spot: "note", change: { note: "h1" }, symptom: "Catatan kecilnya malah paling heboh.", truth: "Catatan bawah ditandai <h1>, padahal bukan judul" },
  { id: "kartu-kejepit", spot: "cardPadding", change: { cardPadding: 0 }, symptom: "Tulisan di menunya kejepit.", truth: "padding kartunya 0, jadi isi nempel ke tepi" },
  { id: "kartu-gembung", spot: "cardPadding", change: { cardPadding: 40 }, symptom: "Menunya gembung, capek scroll-nya.", truth: "padding kartunya kebesaran" },
  { id: "menu-dempet", spot: "menuGap", change: { menuGap: 0 }, symptom: "Menunya dempet kayak angkot.", truth: "gap antar kartu 0" },
  { id: "tombol-kecil", spot: "buttonPadding", change: { buttonPadding: 1 }, symptom: "Tombolnya susah banget dipencet.", truth: "padding tombolnya kekecilan, tingginya di bawah 44px" },
  { id: "tombol-raksasa", spot: "buttonPadding", change: { buttonPadding: 38 }, symptom: "Tombolnya segede gaban.", truth: "padding tombolnya kebesaran" },
  { id: "tombol-dempet", spot: "buttonsGap", change: { buttonsGap: 0 }, symptom: "Aku mau yang atas, kepencet yang bawah.", truth: "gap antar tombol 0" },
];

export type Shop = { address: string; name: string; intro: string; items: [string, string][]; yes: string; no: string; note: string };
export const shops: Shop[] = [
  { address: "warung-bu-sri.contoh", name: "Warung Bu Sri", intro: "Buka dari jam 6 pagi.", items: [["Nasi uduk", "Rp12.000"], ["Es teh", "Rp4.000"], ["Gorengan", "Rp2.000"]], yes: "Pesan", no: "Batal", note: "Diantar sekitar 15 menit." },
  { address: "motor-pak-jo.contoh", name: "Motor Pak Jo", intro: "Servis santai, hasil rapi.", items: [["Ganti oli", "Rp55.000"], ["Tambal ban", "Rp15.000"], ["Servis ringan", "Rp70.000"]], yes: "Booking", no: "Nanti dulu", note: "Hari Minggu libur." },
  { address: "kos-kucing.contoh", name: "Kos Kucing", intro: "Titip kucing, tidurnya nyenyak.", items: [["Sehari", "Rp40.000"], ["Seminggu", "Rp240.000"], ["Mandi", "Rp50.000"]], yes: "Titip", no: "Tanya dulu", note: "Mainan dibawa sendiri." },
];

function shuffle<T>(list: readonly T[]) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const k = Math.floor(Math.random() * (i + 1));
    [out[i], out[k]] = [out[k]!, out[i]!];
  }
  return out;
}
export const anyShop = () => shuffle(shops)[0]!;
/** Three damages on three different spots, none of them from the rounds just played. */
export function pickThree<T extends { id: string; spot: string }>(bank: readonly T[], previous: string[] = []) {
  const picked: T[] = [];
  for (const damage of shuffle(bank)) {
    if (picked.length < 3 && !previous.includes(damage.id) && !picked.some((other) => other.spot === damage.spot)) picked.push(damage);
  }
  return picked;
}
export function breakSite(previous: string[] = []) {
  const picked = pickThree(damages, previous);
  return { shop: anyShop(), damages: picked, site: Object.assign({}, healthy, ...picked.map((damage) => damage.change)) as Site };
}
