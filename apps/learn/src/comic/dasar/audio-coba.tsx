import type { Display, Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { MEOW, plot, round, samplesOf } from "./audio-kejadian";

const time = ["Sampel adalah nomor waktunya.", "Sampel adalah tinggi gelombang pada waktu itu."] as const;
const other = ["Sampel yang mana saja sama.", "Tiap sampel dicatat pada waktunya sendiri. Cocokkan nomornya."] as const;
const quiet = ["Bagian yang hilang dari rekaman terlalu pelan.", "HP hanya tahu tinggi pada waktu sampel. Yang terjadi di antaranya tidak tercatat."] as const;
const bitCount = ["Banyaknya tingkat tinggi sama dengan banyaknya bit.", "Tiap bit tambahan menggandakan banyaknya tingkat."] as const;
const adding = ["Tiap bit tambahan menambah dua tingkat.", "Tiap bit tambahan menggandakan banyaknya tingkat."] as const;
const mixed = ["Sampel per detik dan bit per sampel mengatur hal yang sama.", "Sampel per detik mengatur seberapa sering, bit per sampel mengatur seberapa teliti."] as const;
const always = ["Rekaman yang kasar selalu bisa diperbaiki dengan menaikkan angkanya.", "Cek dulu apakah hasilnya memang berbeda dari gelombang asli."] as const;
const better = ["Lebih banyak sampel pasti terdengar lebih bagus.", "Bentuknya lebih mirip, tapi telinga belum tentu mendengar bedanya."] as const;
const longer = ["Lebih banyak sampel per detik membuat rekaman lebih lama.", "Lamanya tetap. Yang bertambah catatan di tiap detik."] as const;

/* 1. A sample is a height at a moment. */

const ALL = [0, 1, 2, 3, 4, 5, 6, 7];
/** Heights at the four moments, with something else going on in between. */
const wave = (...at: [number, number, number, number]) => at.flatMap((height, i) => [height, (height + (at[i+1] ?? 3))/2]).concat(3);
const measure = (): Experiment => {
  const four = wave(2, 6, 1, 5);
  return {
    ask: "HP mengukur tinggi gelombang pada jarak waktu yang tetap.", more: "Di gambar ini HP mengukur empat kali.", display: plot(four, { marks: ALL, legend: ["Awal suara Moci"] }), says: "Kayak pakai penggaris.",
    moves: [{ label: "Ukur 4 kali", next: () => ({
      feedback: "seen", ask: `Yang tercatat: ${samplesOf(four, 4).join(", ")}.`, more: "Satu tinggi yang dicatat pada satu waktu disebut [sampel].", display: plot(four, { per: 4, marks: ALL, numbered: true, legend: ["Sampel ke-1 sampai ke-4"] }), says: "Jadi empat bilangan.",
      moves: [{ label: "Baca sampel lain", next: () => quiz(reads, "Cari nomornya di bawah. Naik ke titiknya, lalu ke kiri untuk membaca tingginya.", readRight) }],
    }) }],
  };
};
function read(heights: [number, number, number, number], nth: 1 | 2 | 3 | 4, says: string, choices: Round["choices"]): Round {
  const display = plot(wave(...heights), { per: 4, marks: ALL, numbered: true, legend: ["Sampel ke-1 sampai ke-4"] });
  return { ask: "HP mengukur bagian lain dari suara Moci.", task: `Berapa tinggi sampel ke-${nth}?`, says, choices, before: display, after: display, found: `Sampel ke-${nth} tingginya ${heights.at(nth-1)}.` };
}
const reads = [
  read([4, 1, 6, 2], 3, "Yang ketiga.", [wrong("1", "Itu sampel ke-2.", other), wrong("3", "Tiga itu nomor waktunya. Baca tinggi titiknya.", time), right("6")]),
  read([5, 3, 2, 7], 2, "Yang kedua.", [wrong("2", "Dua itu nomor waktunya. Baca tinggi titiknya.", time), right("3"), wrong("5", "Itu sampel ke-1.", other)]),
  read([1, 6, 5, 3], 1, "Yang pertama.", [right("1"), wrong("3", "Itu sampel ke-4.", other), wrong("6", "Itu sampel ke-2.", other)]),
];
const readRight = (now: Round): Experiment => ({ ask: now.found, more: "Rekaman suara di HP adalah deretan sampel seperti ini.", display: now.after, says: "Terbaca!", complete: true });

/* 2. How often: only the samples in a second change here. */

const often = (per: number): Display => plot(MEOW, { per, played: true, legend: ["··· asli", "━ diputar"] });
function gap(slip?: string): Experiment {
  const no = (label: string, miss: string) => ({ label, assessment: { thought: quiet[0], truth: quiet[1] }, next: () => gap(miss) });
  return {
    feedback: slip ? "wrong" : "guess", ask: slip ?? "Dicatat 4 sampel per detik. Saat diputar, titiknya disambung jadi garis tebal.", more: "Puncak dan lembahnya hilang.", task: "Kenapa?", display: often(4), says: slip ? "Bukan itu." : "Kok jadi datar?",
    moves: [
      no("Suaranya terlalu pelan", "Puncaknya justru bagian yang paling tinggi."),
      { label: "Tidak kena sampel", assessment: "correct", next: () => ({
        ask: "Keempat sampel kebetulan jatuh di tinggi yang sama. Yang terjadi di antaranya tidak tercatat.", task: "Sekarang ubah satu hal saja, yaitu sampel per detiknya.", display: often(4), says: "Pantas datar.",
        moves: [{ label: "Pakai 8 sampel per detik", next: () => ({
          feedback: "seen", ask: "Dengan 8 sampel per detik, puncak dan lembahnya mulai kelihatan.", more: "Lama rekamannya tetap 1 detik. Yang bertambah cuma catatannya.", display: often(8), says: "Mulai mirip.",
          moves: [{ label: "Pakai 16 sampel per detik", next: () => ({
            feedback: "seen", mood: "Senang", ask: "Dengan 16 sampel per detik, bentuknya lebih mirip lagi.", more: "Rekaman sungguhan memakai puluhan ribu sampel per detik. Gambar ini cuma sampai 16 supaya titiknya kelihatan.", display: often(16), says: "Hampir sama!", complete: true,
          }) }],
        }) }],
      }) },
      no("Ruang HP habis", "Rekamannya tersimpan utuh, empat sampel."),
    ],
  };
}

/* 3. How precise: the samples stay, their heights are rounded. */

const levels = (bits: number) => Array.from({ length: 2 ** bits }, (_, i) => round(i*7/(2 ** bits - 1), bits));
const fine = (bits: number): Display => plot(MEOW, { per: 8, bits, played: true, marks: bits < 4 ? levels(bits) : [0, 7], legend: [`${bits} bit per sampel`, `${2 ** bits} tingkat`] });
function precise(bits: number, says: string, choices: Round["choices"]): Round {
  return { ask: `Sekarang 8 sampel per detik. Tiap sampel ditulis dengan ${bits} bit.`, task: "Berapa tingkat tinggi yang bisa dibedakan?", says, choices, before: plot(MEOW, { per: 8, legend: [`${bits} bit per sampel`, "? tingkat"] }), after: fine(bits), found: `${bits} bit punya ${2 ** bits} pola, jadi ada ${2 ** bits} tingkat.` };
}
const precisions = [
  precise(3, "Pakai bit lagi.", [wrong("3 tingkat", "Tiga itu banyaknya bit.", bitCount), wrong("6 tingkat", "Bukan 3 + 3. Tiap bit menggandakan: 2, 4, 8.", adding), right("8 tingkat")]),
  precise(2, "Kalau cuma dua?", [wrong("2 tingkat", "Dua itu banyaknya bit.", bitCount), right("4 tingkat"), wrong("8 tingkat", "Delapan itu untuk 3 bit.", adding)]),
  precise(4, "Kalau empat?", [wrong("4 tingkat", "Empat itu banyaknya bit.", bitCount), wrong("8 tingkat", "Bukan 4 + 4. Tiap bit menggandakan: 2, 4, 8, 16.", adding), right("16 tingkat")]),
];
const preciseRight = (now: Round): Experiment => ({
  ask: now.found, more: "Tinggi yang tidak pas dibulatkan ke tingkat terdekat.", task: "Coba kurangi bitnya, sampelnya tetap 8.", display: now.after, says: "Tepat!",
  moves: [{ label: "Pakai 2 bit per sampel", next: () => ({
    feedback: "seen", ask: "Dengan 2 bit cuma ada tingkat 0, 2, 5 dan 7. Tinggi 3 dicatat jadi 2.", more: "Titiknya tetap delapan, tapi banyak yang bergeser.", display: fine(2), says: "Kasar, ya.",
    moves: [{ label: "Pakai 4 bit per sampel", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Dengan 4 bit ada 16 tingkat. Titiknya kembali dekat ke gelombang asli.", more: "Sampel per detik mengatur seberapa sering. Bit per sampel mengatur seberapa teliti.", display: fine(4), says: "Lebih pas.", complete: true,
    }) }],
  }) }],
});

/* 4. A new case: which of the two is too low, or neither. */

const DRUM = [0, 6, 1, 5, 0, 7, 2, 4, 0, 6, 1, 7, 0, 5, 2, 6, 0], HUM = [1, 2, 3, 4, 5, 6, 6, 6, 5, 4, 3, 2, 1, 1, 1, 1, 1];
const often4 = "Sampelnya kurang", exact = "Bitnya kurang", enough = "Sudah cukup";
function check(what: string, sound: number[], per: number, bits: number, says: string, choices: Round["choices"], found: string): Round {
  const display = plot(sound, { per, bits, played: true, marks: bits < 4 ? levels(bits) : [], legend: [`${per} sampel/detik`, `${bits} bit/sampel`] });
  return { ask: `Kasus baru. Raka merekam ${what} selama 1 detik.`, task: "Garis tebal dibanding aslinya, apa masalahnya?", says, choices, before: display, after: display, found };
}
const checks = [
  check("dengung kulkas", HUM, 8, 1, "Punya Raka aneh.", [wrong(often4, "Delapan sampel itu tersebar rata. Yang salah tingginya.", mixed), right(exact), wrong(enough, "Garis tebalnya cuma di atas atau di bawah, padahal aslinya naik pelan.", always)], "Dengan 1 bit cuma ada dua tingkat, 0 dan 7."),
  check("ketukan drum", DRUM, 4, 4, "Drumnya hilang.", [right(often4), wrong(exact, "Tinggi yang tercatat sudah tepat. Ketukannya yang terlewat.", mixed), wrong(enough, "Semua ketukannya hilang dari garis tebal.", always)], "Keempat sampel jatuh di antara ketukan, jadi semuanya 0."),
  check("dengung kulkas", HUM, 8, 4, "Coba yang ini.", [wrong(often4, "Gelombangnya naik pelan. Delapan sampel sudah mengikutinya.", mixed), wrong(exact, "Titiknya sudah menempel di gelombang asli.", mixed), right(enough)], "Garis tebal sudah mengikuti gelombang aslinya."),
];
const checkRight = (now: Round): Experiment => ({ ask: now.found, more: "Rekaman dengung kulkas Raka sekarang mirip aslinya. Raka masih mau menaikkannya jadi 16 sampel per detik.", display: plot(HUM, { per: 8, played: true, legend: ["8 sampel/detik", "4 bit/sampel"] }), says: "Ketahuan!", moves: [{ label: "Tebak akibatnya", next: () => raise() }] });
function raise(slip?: string): Experiment {
  const no = (label: string, miss: string, belief: readonly [string, string]) => ({ label, assessment: { thought: belief[0], truth: belief[1] }, next: () => raise(miss) });
  return {
    feedback: slip ? "wrong" : "guess", ask: slip ?? "Rekaman 8 sampel per detik sudah mirip. Raka menaikkannya jadi 16.", task: "Apa yang pasti berubah?", display: plot(HUM, { per: 16, played: true, legend: ["16 sampel/detik", "4 bit/sampel"] }), says: slip ? "Belum tentu." : "Perlu nggak, ya?",
    moves: [
      no("Suaranya lebih bagus", "Garisnya sudah mirip sejak 8 sampel. Bedanya belum tentu terdengar.", better),
      no("Rekamannya lebih lama", "Lamanya tetap 1 detik.", longer),
      { label: "Catatannya dua kali lipat", assessment: "correct", next: () => ({
        ask: "Dari 8 jadi 16 sampel untuk detik yang sama.", more: "Jadi pilih angka yang cukup untuk suaranya. Yang lebih tinggi pasti lebih banyak catatannya, tapi telinga manusia punya batas.", display: plot(HUM, { per: 16, played: true, legend: ["16 sampel/detik", "4 bit/sampel"] }), says: "Secukupnya saja.", complete: true,
      }) },
    ],
  };
}

export const AudioCoba = trials("coba", 1, measure, gap, () => quiz(precisions, "Satu bit membedakan 2 tingkat. Tiap bit tambahan menggandakannya.", preciseRight),
  () => quiz(checks, "Lihat titiknya. Kalau tingginya meleset, bitnya kurang. Kalau ada puncak tanpa titik, sampelnya kurang sering.", checkRight));
