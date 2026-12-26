import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { run, total, trail } from "./cache-coba";

const first = ["Yang diganti selalu yang masuk paling dulu.", "Di simulasi ini yang diganti adalah yang paling lama tidak dibaca."] as const;
const newest = ["Yang diganti adalah yang baru dibaca.", "Di simulasi ini yang diganti adalah yang paling lama tidak dibaca."] as const;
const lost = ["Salinan yang diganti berarti datanya hilang.", "Data di RAM tetap ada. Yang diganti cuma salinannya."] as const;
const number = ["Besar kecilnya alamat menentukan yang diganti.", "Yang menentukan adalah kapan terakhir dibaca."] as const;
const all = ["Semua data selalu sudah ada di cache.", "Yang ada di cache hanya data yang pernah dibaca dan belum diganti."] as const;
const none = ["Data selalu diambil dari RAM, walau salinannya ada.", "Kalau salinannya ada di cache, CPU tidak perlu ke RAM."] as const;
const swap = ["Salinan yang pernah masuk tetap ada selamanya.", "Tempatnya terbatas. Salinan lama diganti saat alamat baru masuk."] as const;

const NAMES = ["Arah", "Tinggi", "Baterai"];
const listed = (reads: number[]) => `${reads.slice(0, -1).join(", ")}, lalu ${reads.at(-1)}`;
/** One of the three is replaced at the last read, and it is never the one that came in first. */
function compass(reads: number[], says: string, reasons: Variant["reasons"]): Variant {
  const gone = run(reads).at(-1)!.out!, name = (address: number) => NAMES[address-30]!;
  return { ask: `Kompas di HP Raka. [CPU] membaca ${listed(reads)}.`, more: "Cache muat 3.", task: "Mana yang harus diambil dari [RAM] lagi?", says,
    before: trail(reads, 3), after: trail(reads), found: `Salinan ${name(gone).toLowerCase()} (${gone}) sudah diganti.`, why: "Kenapa yang itu?", reasons,
    choices: [30, 31, 32].map(address => address === gone ? right(`${name(address)} (${address})`) : address === reads[0] ? wrong(`${name(address)} (${address})`, `${name(address)} masuk paling dulu, tapi dibaca lagi. Salinannya masih ada.`, first) : wrong(`${name(address)} (${address})`, `${name(address)} dibaca sesudah ${name(gone).toLowerCase()}. Salinannya masih ada.`, newest)) };
}
function bus(reads: number[], says: string, found: string, own: Pick<Variant, "choices" | "reasons">): Variant {
  return { ask: `Papan bus membaca ${listed(reads)}. Cache mulai kosong, muat 3.`, more: "Dari cache 1 langkah, dari [RAM] 5.", task: "Berapa totalnya?", says, before: trail(reads, 2), after: trail(reads), found: `${found} Totalnya ${total(reads)} langkah.`, why: "Apa buktinya?", ...own };
}
const late = "Salinan 50 dan 51 sudah diganti sebelum dibaca lagi.";

export const cacheCases: Cases = [
  {
    hint: "Lihat kapan tiap alamat terakhir dibaca. Yang paling lama tidak dibaca diganti saat alamat 33 masuk.",
    same: { ask: "Game dan kompas sama-sama memakai cache yang tempatnya terbatas.", more: "Yang diganti cuma salinannya. Datanya tetap ada di RAM dan bisa diambil lagi.", lesson: ["Game", "44 masuk", "43 diganti"], today: ["Kompas", "33 masuk", "satu diganti"] },
    variants: [
      compass([30, 31, 32, 30, 33], "Utara di mana?", [wrong("Masuk paling dulu", "Yang masuk paling dulu itu arah, dan salinannya masih ada.", first), right("Paling lama tidak dibaca"), wrong("Datanya terhapus dari RAM", "Isi RAM tetap ada. Yang diganti cuma salinannya.", lost)]),
      compass([31, 30, 32, 31, 33], "Naik bukit, nih.", [right("Paling lama tidak dibaca"), wrong("Alamatnya paling kecil", "Kebetulan saja. Yang dilihat kapan terakhir dibaca.", number), wrong("Masuk paling dulu", "Yang masuk paling dulu itu tinggi, dan salinannya masih ada.", first)]),
      compass([30, 32, 31, 30, 33], "Baterainya cukup?", [wrong("Datanya terhapus dari RAM", "Isi RAM tetap ada. Yang diganti cuma salinannya.", lost), wrong("Masuk paling dulu", "Yang masuk paling dulu itu arah, dan salinannya masih ada.", first), right("Paling lama tidak dibaca")]),
    ],
  },
  {
    hint: "Hitung dari kiri. Alamat yang salinannya ada 1 langkah, yang tidak ada 5 langkah. Kalau penuh, yang paling lama tidak dibaca diganti.",
    same: { ask: "Layar game dan papan bus sama-sama membaca berulang.", more: "Cache membantu kalau alamat yang diulang masih muat di dalamnya.", lesson: ["Koin", "dibaca lagi", "1 langkah"], today: ["Papan bus", "cek salinan", "tiap bacaan"] },
    variants: [
      bus([50, 51, 50, 51, 50, 51], "Busnya sudah dekat?", "Dua dari RAM, empat dari cache.", {
        choices: [wrong("6 langkah", "Cache mulai kosong, jadi 50 dan 51 harus diambil dari RAM dulu.", all), right("14 langkah"), wrong("30 langkah", "Mulai bacaan ketiga, salinannya ada di cache.", none)],
        reasons: [right("2 alamat baru, 4 diulang"), wrong("6 bacaan selalu dari RAM", "Bacaan ketiga sampai keenam menemukan salinannya.", none), wrong("Cache sudah berisi semua", "Cache mulai kosong.", all)] }),
      bus([50, 51, 52, 53, 50, 51], "Jadwalnya banyak.", "Semuanya dari RAM.", {
        choices: [wrong("14 langkah", late, swap), wrong("22 langkah", late, swap), right("30 langkah")],
        reasons: [wrong("50 dan 51 masih ada", late, swap), wrong("RAM-nya penuh", "RAM tidak penuh. Yang cuma muat 3 alamat itu cache.", lost), right("50 dan 51 keburu diganti")] }),
      bus([50, 51, 52, 50, 51, 50], "Diulang lagi.", "Tiga dari RAM, tiga dari cache.", {
        choices: [right("18 langkah"), wrong("6 langkah", "Cache mulai kosong, jadi tiga alamat pertama diambil dari RAM.", all), wrong("30 langkah", "Tiga bacaan terakhir menemukan salinannya di cache.", none)],
        reasons: [wrong("2 alamat baru, 4 diulang", "Alamat 52 juga baru. Jadi ada tiga.", all), right("3 alamat baru, 3 diulang"), wrong("6 bacaan selalu dari RAM", "Tiga bacaan terakhir menemukan salinannya.", none)] }),
    ],
  },
];
