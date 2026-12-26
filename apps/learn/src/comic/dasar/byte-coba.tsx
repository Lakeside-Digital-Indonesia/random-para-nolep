import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { group, row } from "./byte-kejadian";
import { codeOf } from "./data-digital-kejadian";

const which = ["Urutan byte tidak berpengaruh.", "Byte pertama delapan bit di kiri, byte kedua delapan bit sesudahnya."] as const;
const total = ["Semua bit dalam deretan dibaca sebagai satu jumlah.", "Tiap byte dibaca sendiri, delapan bit sekali baca."] as const;
const lit = ["Jumlahnya sama dengan banyaknya bit 1.", "Tiap letak berarti jumlah yang berbeda. Jumlahkan arti bit yang 1."] as const;
const same = ["Bilangan terbesarnya sama dengan banyaknya pola.", "Bilangan terbesarnya satu di bawah banyaknya pola, karena 0 ikut memakai pola."] as const;
const length = ["Bilangan terbesarnya sama dengan banyaknya bit.", "Bilangan terbesar didapat dari menjumlahkan arti semua bit."] as const;
const first = ["Bilangan terbesarnya sama dengan arti bit paling kiri.", "Bilangan terbesar didapat dari menjumlahkan arti semua bit."] as const;
const lost = ["Ada bit yang disisihkan, jadi bilangan terbesarnya berkurang satu.", "Semua bit ikut dihitung. Satu pola dipakai untuk 0."] as const;
const few = ["Bilangan sebesar apa pun muat di satu byte.", "Satu byte hanya sampai 255. Yang lebih besar memakai byte tambahan."] as const;
const many = ["Makin banyak byte makin baik, walau tidak perlu.", "Pakai byte secukupnya. Bandingkan bilangannya dengan yang terbesar."] as const;
const gone = ["Tayangan yang sudah dihitung bisa berkurang sendiri.", "Tayangannya tetap. Yang tidak muat adalah bitnya."] as const;
const full = ["Bit yang semuanya 1 berarti sudah kelebihan.", "255 masih muat. Yang tidak muat adalah 256 ke atas."] as const;
const each = ["Satu bit tambahan selalu cukup.", "Tiap bit tambahan menggandakan banyaknya pola. Hitung bilangan terbesarnya."] as const;

const thousands = (value: number) => value.toLocaleString("id-ID");
const eight = (value: number) => codeOf(value, 8);

/* 1. Eight at a time. */

const rule = (): Experiment => ({
  ask: "Stiker Dini 5, stiker Raka 3. Aturan barunya, tiap jumlah ditulis dengan delapan bit.", more: "Yang pendek diberi 0 di depan. Jumlahnya tidak berubah.",
  display: row([{ bits: eight(5) }, { bits: eight(3) }], ["Yang tersimpan"]), says: "Panjang juga, ya.",
  moves: [{ label: "Baca per delapan bit", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Dini terbaca 5 dan Raka terbaca 3. Batasnya selalu sesudah delapan bit.", more: "Delapan bit yang dibaca bersama disebut satu [byte].",
    display: row([{ bits: eight(5), says: "Dini 5" }, { bits: eight(3), says: "Raka 3" }], ["Satu baris, satu byte"]), says: "Nah, benar lagi.",
    moves: [{ label: "Baca deretan lain", next: () => quiz(reads, "Lihat dulu stiker siapa yang ditanya, lalu pilih byte-nya. Jumlahkan arti bit yang 1, mulai dari kanan: 1, 2, 4, 8.", readRight) }],
  }) }],
});
function read(dini: number, raka: number, whose: "Dini" | "Raka", says: string, choices: Round["choices"]): Round {
  return { ask: "Byte 1 stiker Dini, byte 2 stiker Raka.", task: `Berapa stiker ${whose}?`, says, choices, before: row([{ bits: eight(dini), name: "Byte 1" }, { bits: eight(raka), name: "Byte 2" }], ["Yang tersimpan"]),
    after: row([{ bits: eight(dini), says: `Dini ${dini}` }, { bits: eight(raka), says: `Raka ${raka}` }], ["Satu baris, satu byte"]), found: `Stiker ${whose} ${whose === "Dini" ? dini : raka}.` };
}
const reads = [
  read(6, 9, "Raka", "Raka dapat stiker lagi.", [wrong("6 stiker", "Itu byte 1, punya Dini.", which), right("9 stiker"), wrong("15 stiker", "Dua byte itu dua catatan. Jangan dijumlahkan.", total)]),
  read(3, 10, "Dini", "Punyaku berkurang.", [right("3 stiker"), wrong("10 stiker", "Itu byte 2, punya Raka.", which), wrong("13 stiker", "Dua byte itu dua catatan. Jangan dijumlahkan.", total)]),
  read(4, 12, "Raka", "Raka tambah lagi.", [wrong("2 stiker", "Bit yang 1 memang dua, tapi artinya 8 dan 4.", lit), wrong("4 stiker", "Itu byte 1, punya Dini.", which), right("12 stiker")]),
];
const readRight = (now: Round): Experiment => ({ ask: now.found, more: "Garis tadi cuma bantuan. HP tidak menyimpan batasnya, karena satu byte selalu delapan bit.", display: now.after, says: "Terbaca semua!", complete: true });

/* 2. 256 patterns, and 255 as the largest. */

const patterns = (): Experiment => ({
  ask: "Tiap bit tambahan menggandakan banyaknya pola.", more: "Lima bit punya 32 pola. Satu byte, yaitu delapan bit, punya 256 pola.",
  display: sheet([["5 bit", "32 pola"], ["6 bit", "64 pola"], ["7 bit", "128 pola"], ["8 bit", "256 pola"]], [3], ["Banyaknya pola"]), says: "Naiknya cepat.",
  moves: [{ label: "Cari stiker terbanyak", next: () => quiz(tops, "Bilangan terbesar muncul saat semua bitnya 1. Jumlahkan arti semua bit.", topRight) }],
});
const top = (size: number, says: string, choices: Round["choices"]): Round => ({
  ask: `${size === 8 ? "Satu byte" : size + " bit"} punya ${2 ** size} pola.`, task: "Berapa stiker terbanyak yang bisa dicatat?", says, choices,
  before: group(0, "? stiker", [`${size} bit`], size), after: group(2 ** size - 1, `Terbanyak ${2 ** size - 1}`, ["Semua bit 1"], size), found: `Terbanyak ${2 ** size - 1} stiker, saat semua bitnya 1.`,
});
const tops = [
  top(8, "Muat berapa, ya?", [wrong("8 stiker", "Delapan itu banyaknya bit. Artinya sampai 128.", length), right("255 stiker"), wrong("256 stiker", "Polanya memang 256, tapi satu dipakai untuk 0.", same)]),
  top(5, "Kalau bitnya lima?", [right("31 stiker"), wrong("32 stiker", "Polanya memang 32, tapi satu dipakai untuk 0.", same), wrong("5 stiker", "Lima itu banyaknya bit.", length)]),
  top(6, "Kalau bitnya enam?", [wrong("32 stiker", "32 itu arti bit paling kiri saja. Bit lainnya ikut dihitung.", first), wrong("64 stiker", "Polanya memang 64, tapi satu dipakai untuk 0.", same), right("63 stiker")]),
];
const topRight = (now: Round): Experiment => ({ ask: now.found, more: "Banyaknya pola dan bilangan terbesarnya berbeda satu.", display: now.after, says: "Tepat!", moves: [{ label: "Cari sebabnya", next: () => why(now) }] });
function why(now: Round, slip?: string): Experiment {
  const no = (label: string, miss: string) => ({ label, assessment: { thought: lost[0], truth: lost[1] }, next: () => why(now, miss) });
  return {
    feedback: slip ? "wrong" : null, ask: slip ?? now.found, task: "Kenapa terbesarnya satu di bawah banyaknya pola?", display: now.after, says: slip ? "Bukan itu." : "Kenapa, ya?",
    moves: [
      no("Bit terakhir tidak dihitung", "Bit paling kanan berarti 1, dan ikut dijumlahkan."), no("Satu pola rusak", "Semua polanya bisa dipakai."),
      { label: "0 memakai satu pola", assessment: "correct", next: () => ({
        ask: "Satu byte: 256 pola, dari 0 sampai 255.", more: "Tidak punya stiker juga harus bisa dicatat. Polanya 00000000.", display: group(0, "0 stiker", ["Pola pertama"]), says: "Nol juga dicatat!", complete: true,
      }) },
    ],
  };
}

/* 3. More than one byte can hold. */

const school = (): Experiment => ({
  ask: "Stiker satu sekolah dikumpulkan. Jumlahnya 300, dan 300 perlu sembilan bit.", task: "Coba simpan di satu byte, lalu lihat apa yang terbaca.",
  display: sheet([["Stiker sekolah", "300"], ["Bilangan terbesar", "255"]], [], ["Tempatnya satu byte"]), says: "Banyak banget!",
  moves: [{ label: "Simpan di 1 byte", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Yang terbaca cuma 44 stiker. Bit kesembilan berarti 256, dan bit itu tidak muat.", more: "300 − 256 = 44. HP ini tidak memberi peringatan, jadi catatannya salah diam-diam.",
    display: group(300, "300 terbaca 44", ["Satu byte saja"]), says: "Ke mana sisanya?",
    moves: [{ label: "Pakai byte tambahan", next: () => quiz(sizes, "Satu byte sampai 255. Dua byte sampai 65.535. Pilih yang paling sedikit tapi masih muat.", sizeRight) }],
  }) }],
});
const limits = [255, 65535, 16777215];
function size(goal: number, says: string): Round {
  const need = limits.findIndex(limit => goal <= limit) + 1;
  return {
    ask: `Dua byte yang dibaca bersama sampai ${thousands(limits[1]!)}. Stikernya sekarang ${thousands(goal)}.`, task: "Paling sedikit berapa byte?", says,
    before: sheet([["1 byte", "sampai 255"], ["2 byte", "sampai 65.535"], ["3 byte", "sampai 16.777.215"]], [], [`${thousands(goal)} stiker`]),
    after: sheet([["1 byte", "sampai 255"], ["2 byte", "sampai 65.535"], ["3 byte", "sampai 16.777.215"]], [need-1], [`${thousands(goal)} stiker`]),
    choices: limits.map((limit, i) => i+1 === need ? right(`${i+1} byte`) : i+1 < need ? wrong(`${i+1} byte`, `${i+1} byte cuma sampai ${thousands(limit)}.`, few) : wrong(`${i+1} byte`, `Muat, tapi ${need} byte sudah cukup.`, many)),
    found: `${thousands(goal)} stiker muat di ${need} byte.`,
  };
}
const sizes = [size(1000, "Sekolah lain ikut."), size(200, "Banyak yang ditukar."), size(70000, "Satu kota ikut!")];
const sizeRight = (now: Round): Experiment => ({ ask: now.found, more: "Bilangan yang besar tidak perlu bit khusus. Cukup beberapa byte yang dibaca bersama.", display: now.after, says: "Muat semua!", complete: true });

/* 4. A new case: is a small number a small count, or a full byte? */

const video = (): Experiment => ({
  ask: "Kasus baru. Video Moci sudah 250 tayangan, dan aplikasinya mencatat tayangan di satu byte.", more: "Malam ini ada 16 tayangan lagi.",
  display: group(250, "250 tayangan", ["Sebelum malam"]), says: "Moci terkenal!", moves: [{ label: "Tambah 16 tayangan", next: () => quiz(faults, "Hitung dulu jumlah yang seharusnya. Bandingkan dengan 255.", faultRight) }],
});
function fault(from: number, more: number, says: string, spot: 0 | 1 | 2): Round {
  const real = from + more, shown = real % 256, fits = real === shown;
  const answer = right(fits ? "Masih muat" : "Byte-nya tidak muat");
  const others = [wrong(fits ? "Byte-nya tidak muat" : "Masih muat", fits ? `${real} tepat bilangan terbesar satu byte, jadi masih muat.` : `Seharusnya ${real}, lebih besar dari 255.`, full), wrong("Tayangannya berkurang", `Tidak ada tayangan yang ditarik. Seharusnya ${from} + ${more} = ${real}.`, gone)];
  return {
    ask: `Tadi ${from} tayangan, lalu bertambah ${more}. Aplikasi menulis ${shown}.`, task: "Apa yang terjadi?", says, before: group(shown, `Tertulis ${shown}`, ["Sesudah bertambah"]), after: group(real, fits ? `${real} tayangan` : `${real} terbaca ${shown}`, ["Yang terjadi"]),
    choices: [...others.slice(0, spot), answer, ...others.slice(spot)], found: `Seharusnya ${from} + ${more} = ${real}. ${fits ? "Satu byte masih muat." : `${real} − 256 = ${shown}.`}`,
  };
}
const faults = [fault(250, 16, "Kok malah sedikit?", 1), fault(250, 5, "Yang ini?", 0), fault(240, 20, "Turun lagi?", 2)];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Angka yang tiba-tiba kecil belum tentu berarti datanya hilang.", task: "Cek dulu batas tempatnya.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Perbaiki tempatnya", next: () => quiz(grows, "Sembilan bit sampai 511. Tiap bit tambahan menggandakan, jadi berikutnya 1.023, lalu 2.047.", growRight) }] });
function grow(goal: number, need: number, says: string): Round {
  const last = (more: number) => 2 ** (8+more) - 1;
  return {
    ask: `Delapan bit cuma sampai 255. Aplikasinya perlu sampai ${thousands(goal)} tayangan.`, task: "Paling sedikit tambah berapa bit?", says, before: group(255, "Terbesar 255", ["8 bit"]), after: group(last(need), `Terbesar ${thousands(last(need))}`, [`${8+need} bit`], 8+need),
    choices: [1, 2, 3].map(more => more === need ? right(`${more} bit`) : more < need ? wrong(`${more} bit`, `${8+more} bit cuma sampai ${thousands(last(more))}.`, each) : wrong(`${more} bit`, `Muat, tapi ${need} bit sudah cukup sampai ${thousands(last(need))}.`, many)),
    found: `${8+need} bit sampai ${thousands(last(need))}.`,
  };
}
const grows = [grow(1000, 2, "Targetnya seribu."), grow(500, 1, "Lima ratus dulu."), grow(2000, 3, "Sekalian dua ribu.")];
const growRight = (now: Round): Experiment => ({ ask: now.found, more: "HP biasanya menambah satu byte sekaligus, karena tempat di HP dibagi per byte. Jadinya 16 bit, sampai 65.535.", display: now.after, says: "Aman sampai viral.", complete: true });

export const ByteCoba = trials("coba", 1, rule, patterns, school, video);
