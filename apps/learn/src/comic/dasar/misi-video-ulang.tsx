import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { videoCauses } from "./misi-video-kejadian";

const [site, shared, busy] = videoCauses.map(({ thought, truth }) => [thought, truth] as const) as [readonly [string, string], readonly [string, string], readonly [string, string]];
const proof = ["Bukti apa pun cukup untuk menentukan sebabnya.", "Pilih bukti yang membedakan sebabnya dari sebab lain."] as const;
const lucky = ["Kalau satu tindakan tidak menolong, masalahnya tidak bisa dibetulkan.", "Tindakan yang tidak menolong juga bukti. Sebabnya ada di tempat lain."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const causes = ["Situsnya telat mengirim", "Jalurnya dibagi", "CPU-nya sibuk"];
const match = (says: string, [stock, others, got, own]: [string, string, string, string], look: number[], more: Own): Variant => {
  const show = (rows: number[]) => sheet([["Cadangan", stock], ["Mengunduh juga", others], ["Yang didapat", got], ["Giliran video", own]], rows, ["TV Paman"]);
  return { ask: "Pertandingan di TV Paman macet. Videonya perlu 12 [Mbps] dan 4 dari 8 giliran [CPU].", task: "Apa sebabnya?", says, why: "Bukti mana yang paling menentukan?", before: show([]), after: show(look), ...more };
};
const tried = (did: string, short: string, says: string, more: Own): Variant => {
  const show = (look: number[]) => sheet([["Dicoba", short], ["Hasilnya", more.found.startsWith("Yang di rumah") ? "tetap macet" : "lancar"]], look, ["HP Tante"]);
  return { ask: `Video latihan Tante macet. ${did}`, task: "Apa yang mungkin jadi sebabnya?", says, why: "Kenapa kamu yakin?", before: show([]), after: show([1]), ...more };
};

export const misiVideoCases: Cases = [
  {
    hint: "Cadangan 0 berarti datanya telat. Kalau telat, lihat apakah ada yang mengunduh juga. Kalau cadangannya ada, lihat giliran videonya.",
    same: { ask: "HP Ibu dan TV Paman diperiksa dengan urutan yang sama.", more: "Cadangan dulu, lalu jalurnya atau giliran CPU.", lesson: ["HP Ibu", "cadangan 0,", "dibagi"], today: ["TV Paman", "cek", "cadangan"] },
    variants: [
      match("Lagi seru, nih!", ["30 detik", "2 perangkat", "20 Mbps", "1 dari 8"], [0, 3], { found: "Datanya sudah sampai. Yang kurang giliran CPU.",
        choices: [wrong(causes[0]!, "Yang didapat 20 Mbps, lebih dari yang diperlukan.", site), wrong(causes[1]!, "Memang dibagi, tapi 20 Mbps masih lebih dari cukup.", shared), right(causes[2]!)],
        reasons: [wrong("2 perangkat mengunduh", "Benar, tapi datanya tetap cukup.", proof), right("Giliran cuma 1 dari 8"), wrong("Layarnya macet", "Itu gejalanya. Ketiga sebab terlihat begitu.", proof)] }),
      match("Babak kedua, macet lagi.", ["0 detik", "3 perangkat", "6 Mbps", "5 dari 8"], [1, 2], { found: "Bagian untuk TV terlalu kecil, karena jalurnya dibagi.",
        choices: [wrong(causes[0]!, "Yang didapat kecil karena tiga perangkat lain ikut mengunduh.", site), right(causes[1]!), wrong(causes[2]!, "Videonya mendapat 5 giliran, lebih dari cukup.", busy)],
        reasons: [right("3 lain ikut mengunduh"), wrong("Cadangannya 0", "Itu menunjukkan datanya telat, belum menunjukkan sebabnya.", proof), wrong("Giliran 5 dari 8", "Itu malah menunjukkan CPU-nya tidak sibuk.", busy)] }),
      match("Perpanjangan waktu!", ["0 detik", "tidak ada", "4 Mbps", "5 dari 8"], [1, 2], { found: "Tidak ada yang membagi jalurnya, tapi datanya sedikit. Situsnya telat.",
        choices: [right(causes[0]!), wrong(causes[1]!, "Tidak ada perangkat lain yang mengunduh.", shared), wrong(causes[2]!, "Videonya mendapat 5 giliran, lebih dari cukup.", busy)],
        reasons: [wrong("Cadangannya 0", "Jalur yang dibagi juga membuat cadangannya 0.", proof), wrong("Giliran 5 dari 8", "Itu cuma menunjukkan CPU-nya tidak sibuk.", busy), right("4 Mbps tanpa pembagi")] }),
    ],
  },
  {
    hint: "Tanya: tindakan itu mengubah apa? Kalau videonya jadi lancar, yang diubah itu yang tadi kurang.",
    same: { ask: "Hasil sebuah tindakan juga bukti.", more: "Yang menolong menunjukkan apa yang tadi kurang. Yang tidak menolong mencoret satu sebab.", lesson: ["Laptop Dini", "satu beres,", "cek lagi"], today: ["HP Tante", "baca", "hasilnya"] },
    variants: [
      tried("Tante menutup Game, lalu videonya lancar.", "tutup Game", "Kok langsung jalan?", { found: "Yang kurang giliran CPU, dan tadi dipakai Game.",
        choices: [right(causes[2]!), wrong(causes[1]!, "Menutup Game di HP yang sama tidak menghentikan unduhan perangkat lain.", shared), wrong(causes[0]!, "Menutup Game tidak mengubah situsnya.", site)],
        reasons: [wrong("Game memang jahat", "Bukan soal Game-nya. Yang penting apa yang kembali sesudah ditutup.", proof), right("Giliran CPU kembali"), wrong("Situsnya jadi cepat", "Situsnya tidak tahu apa yang ditutup di HP Tante.", site)] }),
      tried("Tante menjeda unduhan laptop, lalu videonya lancar.", "jeda unduhan laptop", "Laptopnya biang kerok?", { found: "Jalurnya tadi dibagi dengan unduhan di laptop.",
        choices: [wrong(causes[2]!, "Laptop itu perangkat lain. CPU di HP Tante tidak berubah.", busy), right(causes[1]!), wrong(causes[0]!, "Situsnya tidak berubah karena laptop Tante.", site)],
        reasons: [wrong("CPU HP jadi longgar", "Unduhan di laptop tidak memakai CPU di HP.", busy), wrong("Laptopnya rusak", "Laptopnya cuma mengunduh lewat jalur yang sama.", proof), right("Bagian HP bertambah")] }),
      tried("Tante menutup semua aplikasi dan menjeda semua unduhan, tapi tetap macet.", "dua-duanya", "Sudah semuanya, lho.", { found: "Yang di rumah sudah longgar. Tinggal situsnya yang telat.",
        choices: [wrong(causes[2]!, "Semua aplikasi lain sudah ditutup.", busy), wrong(causes[1]!, "Semua unduhan lain sudah dijeda.", shared), right(causes[0]!)],
        reasons: [right("Dua sebab sudah dicoret"), wrong("Tidak ada yang menolong", "Justru itu buktinya. Dua sebab lain sudah tidak mungkin.", lucky), wrong("HP-nya sudah tua", "Umur HP belum diperiksa, dan bukan bukti.", proof)] }),
    ],
  },
];
