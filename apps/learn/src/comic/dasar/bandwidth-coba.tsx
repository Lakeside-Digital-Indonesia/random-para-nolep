import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { count, type Part, seconds, tube } from "./bandwidth-kejadian";

const letters = ["Mb dan MB sama saja.", "MB itu megabyte, Mb itu megabit. Satu byte delapan bit."] as const;
const direction = ["Bit dan byte boleh dikali atau dibagi sesukanya.", "Dari byte ke bit dikali 8, dari bit ke byte dibagi 8."] as const;
const added = ["Bit dan byte diubah dengan menambah 8.", "Tiap byte berisi delapan bit, jadi dikali 8."] as const;
const each = ["Tiap perangkat mendapat seluruh bandwidth.", "Bandwidth dibagi antara perangkat yang memakainya bersamaan."] as const;
const signal = ["Unduhan melambat berarti sinyalnya melemah.", "Sinyalnya bisa tetap. Cek apakah jalurnya sedang dibagi."] as const;
const widest = ["Bagian terlebar menentukan kecepatannya.", "Bagian tersempit yang menentukan."] as const;
const more = ["Unduhan lambat selalu sembuh kalau langganannya dinaikkan.", "Cari dulu bagian yang membatasi. Melebarkan bagian lain tidak menolong."] as const;

/* 1. Bits and bytes, and the time that comes of them. */

const units = (rows: [string, string][], legend: string, look = rows.length-1) => sheet(rows, [look], Array.of(legend));
const spelled = (): Experiment => ({
  ask: "MB dengan B besar artinya megabyte. Mb dengan b kecil artinya megabit.", more: "Satu byte delapan bit, jadi 1 MB = 8 Mb. Mega berarti satu juta.", task: "Ubah 10 MB jadi megabit.",
  display: units([["1 MB", "1 megabyte"], ["1 Mb", "1 megabit"], ["Jadi 1 MB", "8 Mb"]], "B besar, b kecil"), says: "Cuma beda satu huruf.",
  moves: [{ label: "Ubah 10 MB", next: () => ({
    feedback: "seen", ask: "10 MB × 8 = 80 Mb. Itu yang harus lewat.", more: "Internet Dini 10 Mb per detik. Biasanya ditulis 10 [Mbps].", task: "Bagi 80 Mb dengan 10 Mbps.",
    display: units([["Video", "10 MB"], ["× 8", "80 Mb"]], "Ukuran video"), says: "Oh, delapan puluh.",
    moves: [{ label: "Hitung waktunya", next: () => ({
      feedback: "seen", mood: "Senang", ask: "80 : 10 = 8 detik. Cocok dengan yang tadi.", more: "Ini waktu paling cepat dalam latihan. Sungguhannya biasanya lebih lama.",
      display: units([["Video", "10 MB"], ["× 8", "80 Mb"], [": 10 Mbps", "8 detik"]], "Waktu mengunduh"), says: "Ternyata pas!", moves: [{ label: "Ubah ukuran lain", next: () => quiz(sizes, "Dari MB ke Mb dikali 8, karena satu byte delapan bit. Dari Mb ke MB dibagi 8.", sizeRight) }],
    }) }],
  }) }],
});
function size(from: string, to: "Mb" | "MB", sum: string, says: string, choices: Choice[]): Round {
  return { ask: `Sebuah file ukurannya ${from}.`, task: `Berapa ${to}?`, says, choices, before: units([["Ukuran", from], ["Jadi", `? ${to}`]], "Ubah satuannya", -1), after: units([["Ukuran", from], ["Jadi", sum.split("= ")[1]!]], "Ubah satuannya"), found: `${sum}.` };
}
const sizes = [
  size("3 MB", "Mb", "3 × 8 = 24 Mb", "B besar dulu.", [wrong("3 Mb", "Hurufnya beda. Satu MB berisi delapan Mb.", letters), right("24 Mb"), wrong("11 Mb", "Bukan ditambah 8, tapi dikali 8.", added)]),
  size("40 Mb", "MB", "40 : 8 = 5 MB", "Sekarang kebalikannya.", [wrong("320 MB", "Itu dikali 8. Dari bit ke byte dibagi 8.", direction), wrong("40 MB", "Hurufnya beda. Delapan Mb baru jadi satu MB.", letters), right("5 MB")]),
  size("6 MB", "Mb", "6 × 8 = 48 Mb", "Balik lagi.", [right("48 Mb"), wrong("14 Mb", "Bukan ditambah 8, tapi dikali 8.", added), wrong("6 Mb", "Hurufnya beda. Satu MB berisi delapan Mb.", letters)]),
];
const sizeRight = (now: Round): Experiment => ({ ask: now.found, more: "Ukuran file biasanya ditulis dalam MB, kecepatan internet dalam Mbps. Samakan dulu satuannya.", display: now.after, says: "Hati-hati huruf B!", complete: true });

/* 2. One line, more devices. */

const shared = (mine: string, hers: string, time: string, look: number[] = []) => sheet([["HP Dini", mine], ["Laptop Ibu", hers], ["Video 10 MB", time]], look, ["Jalur rumah 10 Mbps"]);
const together = (): Experiment => ({
  ask: "Banyaknya data yang bisa lewat tiap detik disebut [bandwidth]. Di rumah Dini, 10 Mbps.", more: "HP Dini sedang mengunduh sendirian.", task: "Biarkan laptop Ibu ikut mengunduh.",
  display: shared("10 Mbps", "diam", "8 detik"), says: "Semuanya buatku.",
  moves: [{ label: "Laptop Ibu ikut", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Bandwidth-nya dibagi dua. HP Dini kini 5 Mbps, jadi videonya 16 detik.", more: "Di latihan ini dibagi rata. Sungguhannya bisa berbeda-beda.",
    display: shared("5 Mbps", "5 Mbps", "16 detik", [0, 1]), says: "Jadi dua kali lebih lama!", moves: [{ label: "Hitung pembagiannya", next: () => quiz(shares, "Bagi bandwidth-nya dengan banyaknya perangkat yang sedang mengunduh.", shareRight) }],
  }) }],
});
const shares: Round[] = [
  { ask: "Bandwidth di rumah Raka 20 Mbps. Empat perangkat mengunduh bersamaan, dibagi rata.", task: "Berapa bagian tiap perangkat?", says: "Ramai, ya.", before: sheet([["Bandwidth", "20 Mbps"], ["Yang mengunduh", "4 perangkat"], ["Tiap perangkat", "?"]], [], ["Rumah Raka"]), after: sheet([["Bandwidth", "20 Mbps"], ["Yang mengunduh", "4 perangkat"], ["Tiap perangkat", "5 Mbps"]], [2], ["Rumah Raka"]), found: "20 : 4 = 5 Mbps untuk tiap perangkat.",
    choices: [right("5 Mbps"), wrong("20 Mbps", "20 itu untuk semuanya bersama-sama.", each), wrong("80 Mbps", "Empat perangkat tidak menambah bandwidth. Mereka membaginya.", each)] },
  { ask: "Laptop Ibu selesai mengunduh. HP Dini masih mengunduh.", task: "Jadi berapa bagian HP Dini?", says: "Ibu sudah selesai.", before: shared("5 Mbps", "selesai", "?"), after: shared("10 Mbps", "selesai", "lebih cepat", [0]), found: "HP Dini kembali mendapat 10 Mbps.",
    choices: [wrong("Tetap 5 Mbps", "Tidak ada lagi yang ikut memakai, jadi tidak perlu dibagi.", each), right("10 Mbps"), wrong("15 Mbps", "Bandwidth-nya cuma 10 Mbps. Tidak bisa lebih dari itu.", each)] },
  { ask: "Garis sinyal HP Dini penuh, tapi unduhannya jadi lambat waktu Ibu menonton video.", task: "Kenapa melambat?", says: "Padahal sinyalnya penuh.", before: shared("5 Mbps", "5 Mbps", "16 detik"), after: shared("5 Mbps", "5 Mbps", "16 detik", [0, 1]), found: "Bandwidth-nya sedang dibagi dengan laptop Ibu.",
    choices: [wrong("Sinyalnya melemah", "Garis sinyalnya tetap penuh.", signal), wrong("Videonya jadi lebih besar", "Ukurannya tetap 10 MB.", letters), right("Bandwidth-nya dibagi")] },
];
const shareRight = (now: Round): Experiment => ({ ask: now.found, more: "Makin banyak yang memakai bersamaan, makin kecil bagian masing-masing.", display: now.after, says: "Gantian saja, deh.", complete: true });

/* 3. The narrowest part of the way. */

const SITE: Part = ["Situs video", 50], CABLE: Part = ["Kabel rumah", 10], AIR: Part = ["Wi-Fi", 40], legend = ["Angka: Mbps"];
const narrow = (): Experiment => ({
  ask: "Video 10 MB lewat tiga bagian: dari situsnya, lewat kabel rumah, lalu Wi-Fi ke HP Dini.", more: "Waktunya 8 detik.", task: "Lebarkan Wi-Fi-nya dari 40 jadi 80 Mbps.",
  display: tube([SITE, CABLE, AIR], legend), says: "Biar makin cepat.",
  moves: [{ label: "Lebarkan Wi-Fi", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Waktunya tetap 8 detik. Wi-Fi-nya lebih lebar, tapi datanya masih tertahan di kabel rumah.", task: "Lebarkan kabel rumahnya jadi 40 Mbps.",
    display: tube([SITE, CABLE, ["Wi-Fi", 80]], legend, 1), says: "Sia-sia, dong?",
    moves: [{ label: "Lebarkan kabel rumah", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Sekarang 2 detik. 80 Mb dibagi 40 Mbps.", more: "Bagian yang paling sempit menentukan kecepatan seluruh perjalanan.",
      display: tube([SITE, ["Kabel rumah", 40], ["Wi-Fi", 80]], legend, 1), says: "Nah, baru terasa!", moves: [{ label: "Hitung jalur lain", next: () => quiz(trips, "Cari angka terkecil di ketiga bagian. Kalikan ukuran file dengan 8, lalu bagi dengan angka itu.", tripRight) }],
    }) }],
  }) }],
});
function trip(mb: number, lines: [number, number, number], says: string, choices: Choice[]): Round {
  const least = Math.min(...lines), parts = lines.map((line, i): Part => [["Situs video", "Kabel rumah", "Wi-Fi"][i]!, line]);
  return { ask: `File ${mb} MB lewat ketiga bagian ini.`, task: "Paling cepat berapa detik?", says, choices, before: tube(parts, legend), after: tube(parts, legend, lines.indexOf(least)), found: `${mb} × 8 = ${mb*8} Mb, dibagi ${least} Mbps, jadi ${count(seconds(mb, least))} detik.` };
}
const trips = [
  trip(10, [50, 100, 20], "Mana yang sempit?", [wrong("0,5 detik", "10 MB dibagi 20 Mbps, padahal satuannya belum sama.", letters), wrong("0,8 detik", "Itu memakai 100 Mbps, bagian yang paling lebar.", widest), right("4 detik")]),
  trip(5, [8, 40, 100], "Yang sempit pindah.", [right("5 detik"), wrong("1 detik", "Itu memakai kabel rumah. Situsnya lebih sempit.", widest), wrong("0,4 detik", "Itu memakai Wi-Fi, bagian yang paling lebar.", widest)]),
  trip(15, [60, 20, 40], "File-nya lebih besar.", [wrong("2 detik", "Itu memakai situsnya, bagian yang paling lebar.", widest), right("6 detik"), wrong("3 detik", "Itu memakai Wi-Fi. Kabel rumahnya lebih sempit.", widest)]),
];
const tripRight = (now: Round): Experiment => ({ ask: now.found, more: "Melebarkan bagian lain tidak mengubah waktunya, selama yang tersempit tetap.", display: now.after, says: "Cari yang paling sempit.", complete: true });

/* 4. A new case: what holds it back, before paying for more. */

const granny = (): Experiment => ({
  ask: "Kasus baru. Unduhan di rumah Nenek lambat, dan Paman mau membayar bandwidth yang lebih besar.", more: "Belum tentu itu sebabnya.", task: "Periksa dulu jalurnya.",
  display: sheet([["Kabel rumah", "?"], ["Perangkat lain", "?"], ["Unduhan di HP", "?"]], [], ["Rumah Nenek"]), says: "Tunggu dulu, Paman.",
  moves: [{ label: "Periksa jalurnya", next: () => quiz(limits, "Bandingkan unduhan dengan kabel rumah. Kalau lebih kecil, lihat apakah ada perangkat lain yang ikut memakai.", limitRight) }],
});
const kinds = ["Kabel rumahnya sempit", "Dibagi perangkat lain", "Situsnya yang sempit"];
type Seen = [line: number, others: string, got: number];
const seen = ([line, others, got]: Seen, look: number[] = []) => sheet([["Kabel rumah", `${line} Mbps`], ["Perangkat lain", others], ["Unduhan di HP", `${got} Mbps`]], look, ["Rumah Nenek"]);
function limit(at: 0 | 1 | 2, now: Seen, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: "Situsnya biasa mengirim jauh lebih cepat, dan Wi-Fi-nya lebar. Ini hasil pemeriksaannya.", task: "Apa yang membatasi unduhannya?", says, found, before: seen(now), after: seen(now, at === 1 ? [1, 2] : [0, 2]), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const limits = [
  limit(1, [40, "3 mengunduh", 10], "Rumahnya ramai.", "40 Mbps dibagi empat perangkat, jadi 10 Mbps.", [wrong(kinds.at(0)!, "Kabelnya 40 Mbps, cukup lebar. Tapi dipakai empat perangkat.", more), wrong(kinds.at(2)!, "10 Mbps itu persis seperempat dari 40. Itu pembagiannya.", each)]),
  limit(2, [40, "diam", 5], "Sendirian, tapi lambat.", "Kabelnya masih longgar, jadi yang sempit hari ini situsnya.", [wrong(kinds.at(0)!, "Kabelnya bisa 40 Mbps. Yang dipakai baru 5.", more), wrong(kinds.at(1)!, "Perangkat lain sedang diam.", each)]),
  limit(0, [8, "diam", 8], "Delapan dari delapan.", "Unduhannya sudah memakai seluruh kabel rumah.", [wrong(kinds.at(1)!, "Perangkat lain sedang diam.", each), wrong(kinds.at(2)!, "Unduhannya sudah penuh, 8 dari 8 Mbps. Situsnya tidak menahan.", widest)]),
];
const limitRight = (now: Round): Experiment => ({ ask: now.found, more: "Dua angka saja sudah bisa menunjukkan letaknya.", task: "Sekarang pilih tindakan yang menolong.", display: now.after, says: "Ketemu sebabnya!",
  moves: [{ label: "Bantu Paman", next: () => quiz(acts, "Tindakan yang menolong selalu mengenai bagian yang membatasi. Yang lain tidak mengubah apa pun.", actRight) }] });
const does = ["Tambah bandwidth rumah", "Tunda unduhan lain", "Coba lagi nanti"];
function act(at: 0 | 1 | 2, now: Seen, then: Seen, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Apa yang paling menolong?", says, found, before: seen(now), after: seen(then, [2]), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const acts = [
  act(0, [8, "diam", 8], [40, "diam", 40], "Unduhan Nenek sudah memakai seluruh kabel rumah, dan tetap terlalu lambat.", "Kali ini Paman benar?", "Kabel rumahnya jadi 40 Mbps, dan unduhannya ikut naik.", [wrong(does.at(1)!, "Tidak ada perangkat lain yang sedang mengunduh.", each), wrong(does.at(2)!, "Situsnya tidak bermasalah. Besok pun kabelnya tetap 8 Mbps.", more)]),
  act(2, [40, "diam", 5], [40, "diam", 30], "Situsnya sedang ramai, jadi hanya mengirim 5 Mbps ke tiap pengunjung.", "Situsnya sibuk.", "Situsnya sudah sepi, dan unduhannya jadi 30 Mbps.", [wrong(does.at(0)!, "Kabelnya masih longgar. Menambahnya tidak mengubah situsnya.", more), wrong(does.at(1)!, "Tidak ada perangkat lain yang sedang mengunduh.", each)]),
  act(1, [40, "3 mengunduh", 10], [40, "diam", 40], "Tiga perangkat lain sedang mengunduh. Nenek butuh file-nya sekarang.", "Gantian, ya.", "Yang lain menunggu, dan unduhan Nenek jadi 40 Mbps.", [wrong(does.at(0)!, "Menolong sedikit, tapi perlu biaya dan waktu. Yang lain bisa menunggu.", more), wrong(does.at(2)!, "Situsnya tidak bermasalah. Yang membagi jalurnya ada di rumah.", more)]),
];
const actRight = (now: Round): Experiment => ({ ask: now.found, more: "Cari bagian yang membatasi dulu, baru bertindak.", display: now.after, says: "Tepat sasaran.", complete: true });

export const BandwidthCoba = trials("coba", 1, spelled, together, narrow, granny);
