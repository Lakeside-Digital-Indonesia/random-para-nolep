import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { group, row } from "./byte-kejadian";
import { codeOf } from "./data-digital-kejadian";

const which = ["Urutan byte tidak berpengaruh.", "Byte dibaca berurutan dari kiri, delapan bit sekali baca."] as const;
const total = ["Semua bit dalam deretan dibaca sebagai satu jumlah.", "Tiap byte dibaca sendiri, delapan bit sekali baca."] as const;
const bits = ["Byte dan bit sama saja.", "Satu byte adalah delapan bit."] as const;
const few = ["Bilangan sebesar apa pun muat di satu byte.", "Satu byte hanya sampai 255. Yang lebih besar memakai byte tambahan."] as const;
const edge = ["Satu byte bisa mencatat 256.", "Polanya 256, tapi satu dipakai untuk 0. Terbesarnya 255."] as const;
const many = ["Makin banyak byte makin baik, walau tidak perlu.", "Pakai byte secukupnya. Bandingkan bilangannya dengan yang terbesar."] as const;

const eight = (value: number) => codeOf(value, 8);
/** Three counters, and one of them is asked for. A line each, since 24 bits next to each other are too small on a phone. */
function shelf(counts: [number, number, number], place: 0 | 1 | 2, says: string, own: Pick<Variant, "choices" | "reasons">): Variant {
  const name = ["pertama", "kedua", "ketiga"].at(place);
  return { ask: "Kotak pensil mencatat pensil, spidol dan lem. Tiap catatan satu byte, urutannya sama.", task: `Berapa ${["pensil", "spidol", "lem"].at(place)}nya?`, says,
    before: row(counts.map(count => ({ bits: eight(count) })), ["Tiga catatan"]), after: row(counts.map((count, i) => ({ bits: eight(count), says: `${["Pensil", "Spidol", "Lem"].at(i)} ${count}` })), ["Satu baris, satu byte"]),
    found: `Byte ${name} terbaca ${counts.at(place)}.`, why: "Bit mana yang kamu baca?", ...own };
}

function parcel(goal: number, says: string, own: Pick<Variant, "choices" | "reasons" | "found">, line: string): Variant {
  return { ask: `Kantor pos memberi nomor kiriman mulai dari 0. Nomor terakhirnya ${goal.toLocaleString("id-ID")}.`, task: "Paling sedikit berapa byte untuk satu nomor?", says, why: "Apa buktinya?",
    before: sheet([["Nomor terakhir", goal.toLocaleString("id-ID")], ["Satu byte", "8 bit"]], [], ["Nomor kiriman"]), after: goal < 512 ? group(goal, line, ["Dicoba di satu byte"]) : sheet([["1 byte", "sampai 255"], ["2 byte", "sampai 65.535"], ["Nomor terakhir", goal.toLocaleString("id-ID")]], [2], ["Nomor kiriman"]), ...own };
}

export const byteCases: Cases = [
  {
    hint: "Hitung delapan bit dari kiri untuk catatan pertama, delapan berikutnya untuk yang kedua, lalu yang ketiga.",
    same: { ask: "Stiker dan isi kotak pensil disimpan dengan aturan yang sama.", more: "Tanpa tanda batas pun terbaca, karena tiap byte selalu delapan bit.", lesson: ["Stiker", "2 catatan", "2 byte"], today: ["Kotak pensil", "3 catatan", "3 byte"] },
    variants: [
      shelf([5, 2, 1], 1, "Spidolku ada?", {
        choices: [wrong("1", "Itu byte ketiga, lemnya.", which), right("2"), wrong("8", "8 itu kalau ketiganya dijumlahkan.", total)],
        reasons: [wrong("Bit 1 sampai 8", "Itu byte pertama, pensilnya.", which), wrong("Bit kedua saja", "Satu byte delapan bit, bukan satu bit.", bits), right("Bit 9 sampai 16")] }),
      shelf([4, 3, 6], 2, "Lemnya berapa?", {
        choices: [wrong("3", "Itu byte kedua, spidolnya.", which), wrong("4", "Itu byte pertama, pensilnya.", which), right("6")],
        reasons: [right("Bit 17 sampai 24"), wrong("Bit 9 sampai 16", "Itu byte kedua, spidolnya.", which), wrong("Bit ketiga saja", "Satu byte delapan bit, bukan satu bit.", bits)] }),
      shelf([3, 7, 5], 0, "Pensilnya tinggal?", {
        choices: [right("3"), wrong("7", "Itu byte kedua, spidolnya.", which), wrong("15", "15 itu kalau ketiganya dijumlahkan.", total)],
        reasons: [wrong("Bit pertama saja", "Satu byte delapan bit, bukan satu bit.", bits), right("Bit 1 sampai 8"), wrong("Semua bitnya", "Deretan itu berisi tiga catatan.", total)] }),
    ],
  },
  {
    hint: "Satu byte mencatat 0 sampai 255. Dua byte sampai 65.535. Bandingkan dengan nomor terakhirnya.",
    same: { ask: "Stiker sekolah dan nomor kiriman sama-sama punya batas tempat.", more: "Satu byte punya 256 pola, dan nomor terbesarnya 255 karena mulai dari 0.", lesson: ["Stiker 300", "1 byte: 44", "2 byte: muat"], today: ["Nomor kiriman", "cek nomor", "terakhir"] },
    variants: [
      parcel(256, "Dua ratus lima puluh enam.", { found: "256 perlu sembilan bit, jadi 2 byte.",
        choices: [wrong("1 byte", "Terbesarnya 255. Nomor 256 terbaca 0.", edge), right("2 byte"), wrong("256 byte", "Satu byte bisa berisi nomor mana pun dari 0 sampai 255. Tidak perlu satu byte untuk tiap nomor.", many)],
        reasons: [wrong("Satu byte punya 256 pola", "Betul, tapi satu pola dipakai nomor 0. Terbesarnya 255.", edge), wrong("256 lebih besar dari 8", "Yang dibandingkan bukan banyaknya bit, tapi bilangan terbesarnya.", bits), right("Terbesar 1 byte 255")] }, "256 terbaca 0"),
      parcel(255, "Satu nomor dikurangi.", { found: "255 pas di delapan bit, jadi 1 byte.",
        choices: [right("1 byte"), wrong("2 byte", "Muat, tapi 1 byte sudah cukup.", many), wrong("255 byte", "Satu byte bisa berisi nomor mana pun dari 0 sampai 255. Tidak perlu satu byte untuk tiap nomor.", many)],
        reasons: [right("Semua bit 1 jadi 255"), wrong("255 kurang dari 8 bit", "255 memakai kedelapan bitnya.", bits), wrong("Bilangan apa pun muat", "300 saja sudah tidak muat di satu byte.", few)] }, "255 pas"),
      parcel(70000, "Kirimannya makin banyak.", { found: "70.000 lebih dari 65.535, jadi 3 byte.",
        choices: [wrong("1 byte", "Satu byte cuma sampai 255.", few), wrong("2 byte", "Dua byte cuma sampai 65.535.", few), right("3 byte")],
        reasons: [wrong("70.000 punya 3 bagian", "Titik di 70.000 cuma cara menulis. Bandingkan bilangannya.", bits), right("2 byte sampai 65.535"), wrong("Lebih banyak lebih aman", "Empat byte juga muat, tapi tidak perlu.", many)] }, ""),
    ],
  },
];
