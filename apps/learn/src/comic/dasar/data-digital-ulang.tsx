import { type Cases, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { type Display, picture } from "../../lessons/Experiment";
import { Bench, codeOf, Lamp } from "./data-digital-kejadian";

const early = ["Lampu yang diubah langsung mengubah pesan di penerima.", "Pesannya baru sampai sesudah Kirim ditekan."] as const;
const nothing = ["00 bukan pesan karena kedua lampunya mati.", "00 juga pesan kalau dikirim. Artinya ada di tabel."] as const;
const always = ["Satu pola selalu punya arti yang sama.", "Arti pola mengikuti tabel yang dipakai penerima."] as const;

const guessed = ["Arti pola bisa ditebak dari banyaknya lampu yang nyala.", "Arti pola hanya ada di tabel yang dipakai penerima."] as const;

const codes = ["00", "01", "11"], first = ["tunggu", "maju", "tutup"], other = ["maju", "tunggu", "tutup"];
const turn = (table: string[], sent: boolean): Display => ({
  ...picture(<Bench lamps={0} list={codes.map((code, i) => ({ code, word: table[i]! }))} />,
    `Lampu 00. Tabel papan: ${codes.map((code, i) => code + " " + table[i]).join(", ")}. Kiriman sebelumnya 11. Kirim ${sent ? "sudah" : "belum"} ditekan.`),
  legend: ["Lampu 00", sent ? "Sudah dikirim" : "Belum dikirim"],
});
const shown = (code: string, word: string, count: number) => sheet([["Terkirim terakhir", code], ["Tampil di papan", word], ["Jumlah kiriman", String(count)]], [2], ["Papan loket"]);

const less = ["Tiap lampu rusak hanya mengurangi satu atau dua pola.", "Tiap lampu yang tidak bisa berubah membagi jumlah pola jadi separuh."] as const;
const still = ["Lampu yang rusak tetap dihitung saat membuat pola.", "Pola hanya dibuat oleh lampu yang bisa mati dan nyala."] as const;
const add = ["Jumlah pola didapat dari menambah, bukan mengalikan.", "Tiap lampu menggandakan jumlah pola, jadi dikalikan 2."] as const;
/** `broken` has a bit for each lamp that cannot be lit. */
const lamps = (broken: number, text: string): Display => ({
  ...picture(<>{[4, 2, 1].map((mask, i) => <g key={mask}>
    <Lamp x={90 + i*120} y={82} on={!(broken & mask)} digit={false} scale={1.1} />
    {!!(broken & mask) && <path d={`M${68 + i*120} 60l44 44m0-44-44 44`} strokeWidth="8" />}
  </g>)}</>, text), legend: ["Lampu papan menu"],
});
const left = (broken: number): Display => ({
  ...picture(<>{Array.from({ length: 8 }, (_, value) => <g key={value} transform={`translate(${14 + (value >> 1)*100} ${22 + value%2*74})`}>
    <rect width="88" height="60" rx="6" strokeWidth="3" fill={value & broken ? "var(--text)" : "var(--accent)"} />
    <text x="44" y="42" fontSize="35" fontWeight="bold" stroke="none" textAnchor="middle">{codeOf(value, 3)}</text>
    {!!(value & broken) && <path d="M6 54 82 6" strokeWidth="5" />}
  </g>)}</>, `Pola yang bisa dipakai: ${Array.from({ length: 8 }, (_, value) => value).filter(value => !(value & broken)).map(value => codeOf(value, 3)).join(", ")}.`),
  legend: broken ? ["Dicoret: tidak bisa"] : ["Semua bisa"],
});

export const dataDigitalCases: Cases = [
  {
    hint: "Lihat dulu apakah polanya sudah dikirim. Lalu cocokkan pola terakhir yang terkirim dengan tabel papan.",
    same: { ask: "Moci dan papan loket sama-sama menunggu kiriman.", more: "Mengubah lampu belum mengirim apa pun. Sesudah dikirim, 00 pun punya arti menurut tabel.",
      lesson: ["Kirim 00", "Moci diam"], today: ["Kirim 00", "Papan ikut", "tabelnya"] },
    variants: [
      { ask: "Papan loket tadi menerima 11. Dini mengubah lampu jadi 00, tapi belum menekan Kirim.", task: "Apa yang tampil di papan sekarang?", says: "Lampunya sudah mati.", before: turn(first, false),
        choices: [wrong("Tunggu", "00 memang berarti tunggu, tapi polanya belum dikirim.", early), wrong("Maju", "Maju adalah arti 01. Pola itu tidak dikirim.", guessed), right("Tutup")],
        found: "Papan masih menampilkan tutup.", after: shown("11", "tutup", 3), why: "Apa buktinya?",
        reasons: [right("Jumlah kiriman masih 3"), wrong("Papannya rusak", "Papan mengikuti kiriman terakhir, yaitu 11.", early), wrong("00 tidak punya arti", "Di tabel, 00 berarti tunggu. Pesannya saja belum sampai.", nothing)] },
      { ask: "Papan loket tadi menerima 11. Dini mengubah lampu jadi 00, lalu menekan Kirim.", task: "Apa yang tampil di papan sekarang?", says: "Sudah kukirim.", before: turn(first, true),
        choices: [right("Tunggu"), wrong("Maju", "Maju adalah arti 01. Yang terkirim 00.", guessed), wrong("Tutup", "Tutup adalah arti 11. Sesudah itu 00 terkirim.", nothing)],
        found: "Papan sekarang menampilkan tunggu.", after: shown("00", "tunggu", 4), why: "Apa buktinya 00 itu pesan?",
        reasons: [wrong("Kedua lampunya mati", "Lampu mati saja belum cukup. Polanya juga harus dikirim.", early), wrong("00 selalu berarti tunggu", "Artinya mengikuti tabel. Papan lain bisa berbeda.", always), right("Jumlah kiriman jadi 4")] },
      { ask: "Papan di loket sebelah memakai tabel lain. Tadi 11 terkirim, lalu Dini mengirim 00.", more: "Baca tabelnya.", task: "Apa yang tampil sekarang?", says: "Tabelnya beda.", before: turn(other, true),
        choices: [wrong("Tunggu", "Itu arti 00 di papan pertama. Di papan ini tabelnya lain.", always), right("Maju"), wrong("Tutup", "Tutup adalah arti 11. Sesudah itu 00 terkirim.", nothing)],
        found: "Papan sekarang menampilkan maju.", after: shown("00", "maju", 4), why: "Kenapa artinya maju?",
        reasons: [wrong("Papan mengabaikan 00", "Jumlah kiriman bertambah, jadi 00 sampai.", nothing), right("Tabel papannya begitu"), wrong("Kedua lampu mati", "Di papan pertama, dua lampu mati berarti tunggu.", guessed)] },
    ],
  },
  {
    hint: "Tutup lampu yang rusak dengan jari. Berapa pola yang bisa dibuat oleh lampu sisanya?",
    same: { ask: "Tiap lampu yang bisa berubah menggandakan jumlah pola.", more: "Lampu yang selalu mati tidak menambah pola, walau tetap terpasang.",
      lesson: ["2 lampu: 4", "Tambah 1: 8"], today: ["3 lampu: 8", "Rusak 1: 4", "Rusak 2: 2"] },
    variants: [
      { ask: "Papan menu kantin punya tiga lampu. Satu rusak dan selalu mati.", task: "Berapa menu berbeda yang masih bisa ditunjukkan?", says: "Yang kiri rusak.", before: lamps(4, "Tiga lampu. Lampu kiri rusak dan selalu mati."),
        choices: [wrong("8 menu", "Delapan butuh tiga lampu yang semuanya bisa berubah.", still), wrong("6 menu", "Empat pola memerlukan lampu yang rusak, jadi yang hilang bukan dua.", less), right("4 menu")],
        found: "Tinggal empat pola yang bisa dipakai.", after: left(4), why: "Dari mana angka empat itu?",
        reasons: [right("Dua lampu, 2 × 2"), wrong("Dua lampu, 2 + 2", "Hasilnya kebetulan sama. Dengan tiga lampu, 2 + 2 + 2 jadi 6, padahal polanya 8.", add), wrong("Menu kantin cuma 4", "Jumlah pola ditentukan lampunya, bukan banyaknya menu.", still)] },
      { ask: "Lampu papan menu sudah diperbaiki. Ketiganya bisa mati dan nyala.", task: "Berapa menu berbeda yang bisa ditunjukkan?", says: "Sudah benar!", before: lamps(0, "Tiga lampu. Semuanya bisa mati dan nyala."),
        choices: [right("8 menu"), wrong("6 menu", "Tiga lampu dengan dua keadaan dikalikan, bukan ditambah.", add), wrong("4 menu", "Empat adalah jumlah pola untuk dua lampu.", less)],
        found: "Ada delapan pola yang bisa dipakai.", after: left(0), why: "Dari mana angka delapan itu?",
        reasons: [wrong("Kantin punya 8 menu", "Jumlah pola ditentukan lampunya, bukan banyaknya menu.", still), right("Tiga lampu, 2 × 2 × 2"), wrong("Dua lampu, 4 + 4", "Dua lampu punya empat pola. Lampu ketiga yang menggandakannya.", add)] },
      { ask: "Hari ini dua dari tiga lampu papan menu rusak dan selalu mati.", task: "Berapa menu berbeda yang masih bisa ditunjukkan?", says: "Tinggal satu…", before: lamps(6, "Tiga lampu. Lampu kiri dan tengah rusak, selalu mati."),
        choices: [wrong("6 menu", "Enam pola memerlukan lampu yang rusak.", less), right("2 menu"), wrong("4 menu", "Empat butuh dua lampu yang bisa berubah. Sekarang tinggal satu.", still)],
        found: "Tinggal dua pola yang bisa dipakai.", after: left(6), why: "Dari mana angka dua itu?",
        reasons: [wrong("Dua lampunya rusak", "Kalau yang rusak satu, polanya empat, bukan satu.", less), wrong("Tiga dikurangi satu", "Pola tidak dihitung dengan mengurangi jumlah lampu.", add), right("Satu lampu: mati, nyala")] },
    ],
  },
];
