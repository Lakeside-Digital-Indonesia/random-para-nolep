import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { plot } from "./audio-kejadian";

const mixed = ["Sampel per detik dan bit per sampel mengatur hal yang sama.", "Sampel per detik mengatur seberapa sering, bit per sampel mengatur seberapa teliti."] as const;
const longer = ["Lama rekaman ditentukan banyaknya sampel per detik.", "Lama rekaman diatur sendiri. Sampel per detik hanya mengatur seberapa sering."] as const;
const loud = ["Rekaman berubah karena suaranya berbeda.", "Suaranya sama. Yang berubah cara mencatatnya."] as const;
const between = ["Semua yang terjadi selama merekam pasti tercatat.", "Yang tercatat hanya tinggi pada waktu sampel."] as const;
const exact = ["Tinggi yang tercatat selalu tepat.", "Tingginya dibulatkan ke tingkat yang bisa ditulis dengan bitnya."] as const;

const WHISTLE = [2, 4, 6, 6, 5, 3, 1, 1, 2, 4, 6, 7, 6, 4, 2, 1, 2];
function whistle(now: [per: number, bits: number, long: number], says: string, own: Pick<Variant, "choices" | "found" | "why" | "reasons">, row: number): Variant {
  const [per, bits, long] = now;
  return { ask: "Peluit wasit yang sama direkam dua kali. Rekaman pertama 8 sampel per detik, 4 bit per sampel, 1 detik.", more: "Lihat rekaman kedua.", task: "Apa yang diganti?", says,
    before: plot(long > 1 ? [...WHISTLE, ...WHISTLE.slice(1)] : WHISTLE, { per: per*long, bits, played: true, legend: ["Rekaman kedua", `${long} detik`] }),
    after: sheet([["Sampel per detik", `8, lalu ${per}`], ["Bit per sampel", `4, lalu ${bits}`], ["Lama", `1, lalu ${long} detik`]], [row], ["Rekaman 1 dan 2"]), ...own };
}

/** One tick of a clock in eight moments. Every second moment is a sample. */
const tick = (at: number, height: number) => Array.from({ length: 9 }, (_, i) => i === at ? height : 0);
function clock(at: number, height: number, bits: number, says: string, own: Pick<Variant, "choices" | "found" | "why" | "reasons">): Variant {
  const levels = bits === 2 ? [0, 2, 5, 7] : [0, height];
  return { ask: `Jam dinding berdetak sekali, tingginya ${height}. HP mencatat 4 sampel${bits === 2 ? ", dan cuma punya tingkat 0, 2, 5 dan 7" : ""}.`, task: "Bagaimana detaknya tercatat?", says,
    before: plot(tick(at, height), { per: 4, bits, marks: levels, numbered: true, legend: ["Satu detak"] }), after: plot(tick(at, height), { per: 4, bits, played: true, marks: levels, numbered: true, legend: ["··· asli", "━ diputar"] }), ...own };
}

export const audioCases: Cases = [
  {
    hint: "Hitung titiknya dan lihat angka detiknya. Kalau titiknya tetap delapan, lihat apakah tingginya masih menempel di gelombang asli.",
    same: { ask: "Suara Moci dan peluit diatur oleh hal yang sama.", more: "Sampel per detik, bit per sampel, dan lama rekaman bisa diganti sendiri-sendiri.", lesson: ["Suara Moci", "4, 8, 16", "sampel"], today: ["Peluit", "cari yang", "diganti"] },
    variants: [
      whistle([4, 4, 1], "Yang kedua lebih kasar.", {
        choices: [right("Sampel per detik"), wrong("Bit per sampel", "Tinggi titiknya masih tepat. Titiknya yang berkurang.", mixed), wrong("Lama rekaman", "Lamanya tetap 1 detik.", longer)],
        found: "Dalam 1 detik cuma ada 4 titik, dulu 8.", why: "Apa buktinya?",
        reasons: [wrong("Titiknya meleset", "Titiknya masih menempel di gelombang asli.", mixed), wrong("Peluitnya lebih pelan", "Peluitnya sama.", loud), right("Titiknya tinggal 4")] }, 0),
      whistle([8, 1, 1], "Bentuknya aneh.", {
        choices: [wrong("Sampel per detik", "Titiknya masih 8 dalam 1 detik.", mixed), right("Bit per sampel"), wrong("Lama rekaman", "Lamanya tetap 1 detik.", longer)],
        found: "Titiknya tetap 8, tapi tingginya cuma 0 atau 7.", why: "Apa buktinya?",
        reasons: [right("Cuma ada 2 tingkat"), wrong("Titiknya berkurang", "Titiknya tetap 8.", mixed), wrong("Peluitnya lebih keras", "Peluitnya sama.", loud)] }, 1),
      whistle([8, 4, 2], "Lebih panjang?", {
        choices: [wrong("Sampel per detik", "16 titik itu untuk 2 detik. Tiap detiknya tetap 8.", longer), wrong("Bit per sampel", "Tinggi titiknya masih tepat.", mixed), right("Lama rekaman")],
        found: "Ada 16 titik untuk 2 detik, jadi tiap detik tetap 8.", why: "Kenapa bukan sampel per detiknya?",
        reasons: [wrong("16 lebih banyak dari 8", "Bandingkan untuk satu detik yang sama.", longer), right("16 dibagi 2 detik = 8"), wrong("Peluitnya dua kali", "Yang kedua memang lebih lama direkam.", loud)] }, 2),
    ],
  },
  {
    hint: "Lihat apakah ada titik tepat di puncaknya. Kalau ada, lihat apakah tingginya ada di tingkat yang tersedia.",
    same: { ask: "Puncak suara Moci dan detak jam bisa hilang dengan cara yang sama.", more: "HP hanya tahu tinggi pada waktu sampel, dibulatkan ke tingkat yang ada.", lesson: ["Suara Moci", "4 sampel:", "puncak hilang"], today: ["Detak jam", "ada titik di", "puncaknya?"] },
    variants: [
      clock(3, 6, 4, "Tik!", {
        choices: [right("Tidak tercatat"), wrong("Tercatat tepat", "Tidak ada titik di puncaknya.", between), wrong("Tercatat, tapi bergeser", "Semua titiknya di 0. Detaknya sama sekali tidak ada.", exact)],
        found: "Keempat sampelnya 0. Detaknya tidak ada di rekaman.", why: "Kenapa hilang?",
        reasons: [wrong("Detaknya terlalu pelan", "Tingginya 6, cukup tinggi.", loud), right("Jatuh di antara sampel"), wrong("Bitnya kurang", "Bit mengatur tingginya. Di sini titiknya yang tidak ada.", mixed)] }),
      clock(4, 6, 4, "Tik lagi!", {
        choices: [wrong("Tidak tercatat", "Sampel ke-3 tepat di puncaknya.", between), right("Tercatat tepat"), wrong("Tercatat, tapi bergeser", "Tinggi 6 tersedia, jadi tidak dibulatkan.", exact)],
        found: "Sampel ke-3 mencatat 6, sama dengan aslinya.", why: "Kenapa bisa tepat?",
        reasons: [right("Sampel jatuh di puncak"), wrong("Detak selalu tercatat", "Kalau detaknya sedikit lebih awal, ia terlewat.", between), wrong("Jamnya lebih keras", "Tingginya sama dengan detak tadi.", loud)] }),
      clock(4, 4, 2, "Yang ini?", {
        choices: [wrong("Tidak tercatat", "Sampel ke-3 tepat di puncaknya.", between), wrong("Tercatat tepat", "Tingkat 4 tidak ada, jadi harus dibulatkan.", exact), right("Tercatat, tapi bergeser")],
        found: "Tinggi 4 dicatat jadi 5, tingkat yang paling dekat.", why: "Kenapa bergeser?",
        reasons: [wrong("Sampelnya terlambat", "Sampelnya tepat di puncak.", between), wrong("Jamnya berdetak 5", "Tinggi aslinya 4.", loud), right("Tingkat 4 tidak ada")] }),
    ],
  },
];
