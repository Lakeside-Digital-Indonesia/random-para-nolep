import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";

const early = ["Aplikasi yang selesai diunduh langsung terpasang.", "File pemasang masih harus diperiksa, file aplikasinya ditaruh, lalu didaftarkan."] as const;
const icon = ["Kalau ikonnya tidak ada, aplikasinya belum terpasang.", "Cek daftar aplikasi. Kalau ada di sana, cuma ikonnya yang hilang."] as const;
const broken = ["File pemasang yang ditahan selalu berbahaya.", "File bisa juga cuma rusak saat diunduh. Baca hasil pemeriksaannya."] as const;
const wiped = ["Memperbarui aplikasi menghapus data di dalamnya.", "Memperbarui mengganti file aplikasi. Datanya biasanya tetap ada."] as const;
const safe = ["Data tetap ada walau aplikasinya dicopot.", "Mencopot bisa ikut menghapus datanya. Cek atau simpan dulu di tempat lain."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const clock = (says: string, seen: [string, string], look: number[], own: Own): Variant => {
  const show = (rows: number[]) => sheet([["Unduhan", "selesai"], ["Pemeriksaan", seen[0]], ["Daftar aplikasi", seen[1]]], rows, ["Alarm di HP Kakek"]);
  return { ask: "Kakek memasang aplikasi Alarm. Ikonnya tidak ada di layar utama.", task: "Apa yang terjadi?", says, why: "Mana buktinya?", before: show([]), after: show(look), ...own };
};
const ends = ["Masih diperiksa", "Pemasangan ditolak", "Cuma ikonnya hilang"];
const garden = (did: string, says: string, to: [string, string], look: number[], own: Own): Variant => ({
  ask: `Kebun versi 1 di HP Raka berisi 8 pohon. Datanya cuma di situ. ${did}`, task: "Apa yang tampak saat Kebun dibuka?", says, why: "Kenapa begitu?",
  before: sheet([["File Kebun", "versi 1"], ["Pohon", "8"]], [], ["Kebun di HP Raka"]), after: sheet([["File Kebun", to[0]], ["Pohon", to[1]]], look, ["Kebun di HP Raka"]), ...own,
});
const views = ["Versi 2, 8 pohon", "Versi 2, 0 pohon", "Versi 1, 8 pohon"];

export const instalCases: Cases = [
  {
    hint: "Unduhan yang selesai baru langkah 1. Baca baris Pemeriksaan, lalu baris Daftar aplikasi.",
    same: { ask: "Piano dan Alarm dipasang lewat langkah yang sama.", more: "Kalau ikonnya belum ada, cari langkah mana yang belum selesai.", lesson: ["Piano", "baru diunduh,", "belum ada"], today: ["Alarm", "cek langkah", "dan daftar"] },
    variants: [
      clock("Kok belum ada?", ["berjalan", "tidak ada"], [1], { found: "HP masih memeriksa file pemasang Alarm.",
        choices: [right(ends[0]!), wrong(ends[1]!, "Pemeriksaannya masih berjalan, belum ada hasilnya.", broken), wrong(ends[2]!, "Alarm belum ada di daftar aplikasi, jadi belum terpasang.", icon)],
        reasons: [wrong("Unduhan selesai", "Itu baru langkah pertama.", early), right("Pemeriksaan berjalan"), wrong("Ikonnya tidak ada", "Sebabnya bisa macam-macam. Cari langkah yang belum selesai.", icon)] }),
      clock("Sudah lama, nih.", ["tidak utuh", "tidak ada"], [1], { found: "File pemasangnya tidak utuh, jadi HP menolak memasangnya.",
        choices: [wrong(ends[0]!, "Pemeriksaannya sudah selesai, dan hasilnya tidak utuh.", early), right(ends[1]!), wrong(ends[2]!, "Alarm belum ada di daftar aplikasi, jadi belum terpasang.", icon)],
        reasons: [right("Isinya tidak utuh"), wrong("Unduhan selesai", "Selesai diunduh belum tentu utuh.", early), wrong("Kakek salah aplikasi", "Yang diperiksa file-nya, bukan pilihannya.", broken)] }),
      clock("Tadi kayaknya ada.", ["lolos", "ada"], [2], { found: "Alarm sudah terpasang. Yang tidak ada cuma ikonnya.",
        choices: [wrong(ends[0]!, "Pemeriksaannya sudah lolos.", early), wrong(ends[1]!, "Pemeriksaannya lolos, dan Alarm ada di daftar aplikasi.", broken), right(ends[2]!)],
        reasons: [wrong("Pemeriksaan lolos", "Sesudah lolos masih ada dua langkah lagi.", early), wrong("Unduhan selesai", "Itu baru langkah pertama.", early), right("Ada di daftar aplikasi")] }),
    ],
  },
  {
    hint: "Pisahkan file aplikasinya dari datanya. Mana yang diganti, mana yang dihapus?",
    same: { ask: "Rekaman di Piano dan pohon di Kebun sama-sama data buatan pemakainya.", more: "Memperbarui biasanya mempertahankannya. Mencopot bisa menghapusnya.", lesson: ["Piano", "diperbarui,", "rekaman tetap"], today: ["Kebun", "cek file", "dan data"] },
    variants: [
      garden("Ia memperbaruinya ke versi 2.", "Pohonku!", ["versi 2", "8"], [0], { found: "Kebun jadi versi 2, dan pohonnya tetap 8.",
        choices: [right(views[0]!), wrong(views[1]!, "Pohonnya tidak dihapus oleh pembaruan.", wiped), wrong(views[2]!, "Pembaruannya sudah dipasang.", early)],
        reasons: [wrong("Pohonnya ada di versi 2", "Pohon itu dibuat Raka, bukan bawaan versi 2.", wiped), right("Cuma file Kebun diganti"), wrong("File lama masih dipakai", "File-nya sudah versi 2.", early)] }),
      garden("Ia mencopotnya, lalu memasang versi 2.", "Jalan yang lain.", ["versi 2", "0"], [1], { found: "Kebun jadi versi 2, dan pohonnya 0.",
        choices: [wrong(views[0]!, "Datanya ikut terhapus saat Kebun dicopot.", safe), right(views[1]!), wrong(views[2]!, "Versi 1 sudah dicopot.", early)],
        reasons: [right("Datanya ikut terhapus"), wrong("Versi 2 tanpa pohon", "Yang menghapus pohonnya pencopotan, bukan versi 2.", wiped), wrong("Unduhan belum selesai", "Versi 2 sudah terpasang.", early)] }),
      garden("Versi 2 sudah diunduh, tapi belum dipasang.", "Tinggal buka, kan?", ["versi 1", "8"], [0], { found: "Yang terbuka masih versi 1, dan pohonnya tetap 8.",
        choices: [wrong(views[0]!, "Versi 2 masih berupa file pemasang.", early), wrong(views[1]!, "Belum ada yang diganti atau dihapus.", wiped), right(views[2]!)],
        reasons: [wrong("Versi 2 gagal diunduh", "Unduhannya selesai. Yang belum memasangnya.", early), wrong("Datanya menahannya", "Data tidak menahan pembaruan.", wiped), right("Versi 2 belum dipasang")] }),
    ],
  },
];
