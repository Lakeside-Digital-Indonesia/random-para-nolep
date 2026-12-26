import { type Cases, type Choice, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { count, type Part, seconds, tube } from "./bandwidth-kejadian";

const letters = ["Mb dan MB sama saja.", "MB itu megabyte, Mb itu megabit. Satu byte delapan bit."] as const;
const direction = ["Bit dan byte boleh dikali atau dibagi sesukanya.", "Dari byte ke bit dikali 8, dari bit ke byte dibagi 8."] as const;
const widest = ["Bagian terlebar menentukan kecepatannya.", "Bagian tersempit yang menentukan."] as const;
const more = ["Unduhan lambat selalu sembuh kalau langganannya dinaikkan.", "Cari dulu bagian yang membatasi. Melebarkan bagian lain tidak menolong."] as const;

function song(mb: number, line: number, says: string, choices: Choice[], reasons: Choice[]): Variant {
  const need = `${count(seconds(mb, line))} detik`;
  return { ask: `Raka mengunduh lagu ${mb} MB lewat jalur ${line} [Mbps]. Tidak ada yang ikut memakai.`, task: "Paling cepat berapa detik?", says, found: `Lagunya selesai dalam ${need}.`, why: "Apa langkah pertamanya?", choices, reasons,
    before: sheet([["Lagu", `${mb} MB`], ["Jalur", `${line} Mbps`], ["Waktu", "?"]], [], ["Unduhan Raka"]), after: sheet([["Lagu", `${mb*8} Mb`], ["Jalur", `${line} Mbps`], ["Waktu", need]], [2], ["Unduhan Raka"]) };
}

const NAMES = ["Situs foto", "Kabel desa", "Wi-Fi balai"];
/** Which of three parts to widen. Only the narrowest one changes anything. */
function hall(lines: [number, number, number], says: string, reasons: Choice[]): Variant {
  const least = lines.indexOf(Math.min(...lines)), parts = lines.map((line, i): Part => [NAMES.at(i)!, line]);
  return { ask: "Unduhan di balai desa lambat. Cuma satu bagian yang bisa dilebarkan. Angkanya [Mbps].", task: "Bagian mana yang dilebarkan?", says, why: "Kenapa bagian itu?", reasons, before: tube(parts, ["Angka: Mbps"]), after: tube(parts, ["Angka: Mbps"], least), found: `Yang membatasi ${["situs fotonya", "kabel desanya", "Wi-Fi di balai"].at(least)}.`,
    choices: NAMES.map((name, i) => i === least ? right(name) : wrong(name, `${name} sudah ${lines.at(i)} Mbps. Yang menahan bagian ${lines.at(least)} Mbps.`, lines.at(i) === Math.max(...lines) ? widest : more)) };
}

export const bandwidthCases: Cases = [
  {
    hint: "Kalikan ukuran lagunya dengan 8 supaya jadi megabit, lalu bagi dengan angka Mbps.",
    same: { ask: "Video Moci dan lagu Raka dihitung dengan cara yang sama.", more: "MB dikali 8 dulu, baru dibagi Mbps. Hasilnya waktu paling cepat dalam latihan.", lesson: ["Video 10 MB", "80 Mb : 10", "8 detik"], today: ["Lagu Raka", "kali 8,", "lalu dibagi"] },
    variants: [
      song(5, 20, "Lagunya pendek.", [wrong("4 detik", "20 dibagi 5 terbalik. Yang dibagi ukuran lagunya, dalam Mb.", direction), right("2 detik"), wrong("0,25 detik", "Itu 5 dibagi 20, padahal satuannya belum sama.", letters)],
        [right("5 MB jadi 40 Mb"), wrong("5 MB dibagi 20", "MB dan Mbps beda satuan. Samakan dulu.", letters), wrong("20 dibagi 8, jadi Mb", "20 Mbps sudah dalam megabit.", direction)]),
      song(4, 8, "Jalurnya lebih sempit.", [right("4 detik"), wrong("0,5 detik", "Itu 4 dibagi 8, padahal satuannya belum sama.", letters), wrong("2 detik", "8 dibagi 4 terbalik. Yang dibagi ukuran lagunya, dalam Mb.", direction)],
        [wrong("8 dibagi 4", "Itu terbalik, dan satuannya belum sama.", direction), wrong("4 MB dibagi 8 Mbps", "MB dan Mbps beda satuan. Samakan dulu.", letters), right("4 MB jadi 32 Mb")]),
      song(6, 8, "Lagunya lebih panjang.", [wrong("0,75 detik", "Itu 6 dibagi 8, padahal satuannya belum sama.", letters), wrong("4 detik", "Hitung lagi. 6 MB itu 48 Mb.", letters), right("6 detik")],
        [wrong("6 ditambah 8", "Bukan ditambah. Tiap byte berisi delapan bit.", direction), right("6 MB jadi 48 Mb"), wrong("6 MB dibagi 8 Mbps", "MB dan Mbps beda satuan. Samakan dulu.", letters)]),
    ],
  },
  {
    hint: "Bandingkan ketiga angkanya. Yang paling kecil menahan semua yang lain.",
    same: { ask: "Di rumah Dini dan di balai desa, ada satu bagian yang menahan.", more: "Melebarkan bagian lain tidak mengubah waktunya.", lesson: ["Rumah Dini", "50, 10, 40:", "kabelnya"], today: ["Balai desa", "cari angka", "terkecil"] },
    variants: [
      hall([60, 80, 10], "Banyak yang memakai.", [wrong("Wi-Fi paling dekat", "Dekat atau jauh tidak menentukan. Lihat angkanya.", widest), right("Angkanya paling kecil"), wrong("Wi-Fi selalu lambat", "Tidak selalu. Hari ini kebetulan paling sempit.", more)]),
      hall([60, 12, 40], "Wi-Fi-nya sudah diganti.", [right("Angkanya paling kecil"), wrong("Letaknya di tengah", "Letak tidak menentukan. Lihat angkanya.", widest), wrong("Kabel selalu lambat", "Tidak selalu. Hari ini kebetulan paling sempit.", more)]),
      hall([5, 80, 40], "Kabelnya baru.", [wrong("Datanya mulai dari situ", "Urutannya tidak menentukan. Lihat angkanya.", widest), wrong("Fotonya terlalu besar", "Ukuran file mengubah waktunya, bukan bagian mana yang sempit.", more), right("Angkanya paling kecil")]),
    ],
  },
];
