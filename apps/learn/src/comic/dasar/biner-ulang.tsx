import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { lamps, sumOf } from "./biner-kejadian";
import { codeOf } from "./data-digital-kejadian";

const lit = ["Jumlahnya sama dengan banyaknya lampu yang nyala.", "Tiap lampu berarti jumlah yang berbeda. Jumlahkan arti lampu yang nyala."] as const;
const literal = ["0 dan 1 di papan dibaca seperti bilangan biasa.", "Tiap letak punya arti sendiri: 8, 4, 2 dan 1."] as const;
const off = ["Lampu yang mati tetap ikut dihitung.", "Hanya lampu yang nyala yang dijumlahkan."] as const;
const front = ["Hanya lampu nyala yang paling kiri yang dihitung.", "Semua lampu yang nyala dijumlahkan."] as const;
const add = ["Satu lampu tambahan hanya menambah satu hitungan.", "Tiap lampu tambahan menggandakan banyaknya pola."] as const;
const count = ["Banyaknya pola sama dengan bilangan terbesarnya.", "Bilangan terbesarnya satu di bawah banyaknya pola, karena 0 ikut memakai pola."] as const;

const marbles = (value: number, line?: string) => lamps(value, { of: "kelereng", line, legend: ["Tutup stoples"] });
function jar(value: number, says: string, own: Pick<Variant, "choices" | "reasons">): Variant {
  return { ask: `Tutup stoples kelereng punya empat lampu. Sekarang menulis ${codeOf(value, 4)}.`, task: "Berapa kelereng di dalamnya?", says,
    before: marbles(value, "? kelereng"), after: marbles(value), found: `Ada ${value} kelereng.`, why: "Dari mana jumlah itu?", ...own };
}

const jumps = (size: number, line: string) => lamps(2 ** size - 1, { size, of: "lompatan", line, legend: ["Penghitung lompat tali"] });
function rope(size: number, goal: number, more: number, says: string, own: Pick<Variant, "choices" | "reasons">): Variant {
  const top = 2 ** size - 1, last = 2 ** (size + more) - 1;
  return { ask: `Penghitung lompat tali punya ${size} lampu, cuma sampai ${top}. Dini perlu sampai ${goal} lompatan.`, task: "Paling sedikit tambah berapa lampu?", says,
    before: jumps(size, `Terbesar: ${top}`), after: jumps(size + more, `Terbesar: ${last}`), found: `${size + more} lampu bisa menulis sampai ${last}.`, why: "Kenapa itu cukup?", ...own };
}

export const binerCases: Cases = [
  {
    hint: "Lihat angka di bawah tiap lampu. Jumlahkan hanya yang lampunya nyala.",
    same: { ask: "Kue dan kelereng dihitung dengan cara yang sama.", more: "Tiap letak punya arti sendiri. Jumlahkan arti lampu yang nyala.", lesson: ["Kue", "0101", "4 + 1 = 5"], today: ["Kelereng", "8, 4, 2, 1", "jumlahkan"] },
    variants: [
      jar(9, "Berapa isinya?", {
        choices: [wrong("2 kelereng", "Yang nyala memang dua lampu, tapi artinya 8 dan 1.", lit), right("9 kelereng"), wrong("1001 kelereng", "1001 di sini bukan seribu satu. Tiap letak punya arti sendiri.", literal)],
        reasons: [wrong("Lampu yang nyala dua", "Itu banyaknya lampu, bukan jumlah kelerengnya.", lit), right(sumOf(9)), wrong("Angka paling kiri 1", "Angka kiri saja belum cukup. Lampu 1 juga nyala.", literal)] }),
      jar(6, "Tadi ada yang diambil.", {
        choices: [right("6 kelereng"), wrong("15 kelereng", "15 itu kalau semua lampunya nyala. Lampu 8 dan lampu 1 mati.", off), wrong("110 kelereng", "0110 di sini bukan seratus sepuluh. Tiap letak punya arti sendiri.", literal)],
        reasons: [right(sumOf(6)), wrong("Lampu yang nyala dua", "Itu banyaknya lampu, bukan jumlah kelerengnya.", lit), wrong("Lampu yang mati dua", "Lampu yang mati tidak dihitung.", lit)] }),
      jar(10, "Diisi lagi.", {
        choices: [wrong("2 kelereng", "Yang nyala memang dua lampu, tapi artinya 8 dan 2.", lit), wrong("8 kelereng", "Lampu 8 memang nyala. Lampu 2 juga.", front), right("10 kelereng")],
        reasons: [wrong("Dua angka terakhir 10", "Kebetulan mirip. Yang dihitung lampu 8 dan lampu 2.", literal), wrong("Lampu yang nyala dua", "Itu banyaknya lampu, bukan jumlah kelerengnya.", lit), right(sumOf(10))] }),
    ],
  },
  {
    hint: "Tiap lampu baru berarti dua kali lampu terbesar yang ada. Jumlahkan arti semua lampu.",
    same: { ask: "Penghitung pengunjung dan lompat tali sama-sama bisa kehabisan tempat.", more: "Tiap lampu tambahan menggandakan banyaknya pola. Bilangan terbesarnya satu di bawah itu.", lesson: ["Pengunjung", "3 lampu: 7", "4 lampu: 15"], today: ["Lompat tali", "gandakan,", "kurangi satu"] },
    variants: [
      rope(4, 20, 1, "Hari ini targetnya 20.", {
        choices: [right("1 lampu"), wrong("4 lampu", "Lampunya tidak perlu digandakan. Satu lampu sudah menggandakan polanya.", add), wrong("5 lampu", "20 memang 5 lebih banyak dari 15, tapi satu lampu baru berarti 16.", add)],
        reasons: [wrong("20 − 15 = 5", "Selisihnya bukan banyaknya lampu.", add), right("16 + 15 = 31"), wrong("5 lampu punya 5 pola", "Lima lampu punya 32 pola.", count)] }),
      rope(4, 60, 2, "Mau coba 60!", {
        choices: [wrong("1 lampu", "Lima lampu baru sampai 31.", add), right("2 lampu"), wrong("45 lampu", "60 memang 45 lebih banyak dari 15, tapi lampu baru berarti 16, lalu 32.", add)],
        reasons: [right("6 lampu sampai 63"), wrong("6 lampu sampai 64", "Polanya 64, tapi satu dipakai 0. Terbesarnya 63.", count), wrong("60 − 15 = 45", "Selisihnya bukan banyaknya lampu.", add)] }),
      rope(4, 100, 3, "Rekor kelas 100.", {
        choices: [wrong("1 lampu", "Lima lampu baru sampai 31.", add), wrong("2 lampu", "Enam lampu baru sampai 63.", add), right("3 lampu")],
        reasons: [wrong("7 lampu sampai 128", "Polanya 128, tapi satu dipakai 0. Terbesarnya 127.", count), wrong("100 − 15 = 85", "Selisihnya bukan banyaknya lampu.", add), right("7 lampu sampai 127")] }),
    ],
  },
];
