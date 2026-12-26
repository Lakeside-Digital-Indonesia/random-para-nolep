import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { photoCauses } from "./misi-foto-kejadian";

const [room, net, server] = photoCauses.map(({ thought, truth }) => [thought, truth] as const) as [readonly [string, string], readonly [string, string], readonly [string, string]];
const bars = ["Garis sinyal penuh berarti jaringannya jalan.", "Garis sinyal cuma mengukur HP ke router. Coba buka situs lain."] as const;
const again = ["Kalau ragu, kirim ulang saja.", "Cek dulu. Kiriman ulang bisa membuat dua salinan."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const causes = ["Ruang HP-nya habis", "Jaringannya putus", "Server-nya menolak"];
const garden = (says: string, [free, other, code]: [string, string, string], look: number, own: Own): Variant => {
  const show = (rows: number[]) => sheet([["Garis sinyal", "penuh"], ["Ruang kosong", free], ["Situs lain", other], ["Kode server", code]], rows, ["HP Nenek"]);
  return { ask: "Foto kebun Nenek 6 MB, dan gagal terkirim. Aplikasinya perlu menyimpan salinannya dulu di HP.", task: "Apa sebabnya?", says, why: "Baris mana buktinya?", before: show([]), after: show(Array.of(look)), ...own };
};
const does = ["Perkecil fotonya", "Buka halamannya dulu", "Pakai data seluler"];
const form = (says: string, [left, code, other]: [string, string, string], after: [string, string], own: Own): Variant => ({
  ask: "Kakek mengirim foto formulir ke situs kantor desa, tapi di HP tertulis gagal.", task: "Tindakan mana yang cocok?", says, why: "Apa petunjuknya?",
  before: sheet([["Garis di HP", left], ["Kode server", code], ["Situs lain", other]], [], ["HP Kakek"]), after: sheet([["Garis di HP", left], ["Kode server", code], ["Situs lain", other], after], [3], ["HP Kakek"]), ...own,
});

export const misiFotoCases: Cases = [
  {
    hint: "Ada kode penolakan? [Server]-nya. Tanpa kode, lihat situs lain, lalu bandingkan ruang kosong dengan 6 MB.",
    same: { ask: "HP Dini dan HP Nenek diperiksa dengan cara yang sama.", more: "Tulisan gagalnya sama, jadi yang dibaca buktinya.", lesson: ["HP Dini", "situs lain", "gagal juga"], today: ["HP Nenek", "cari baris", "yang janggal"] },
    variants: [
      garden("Mawarnya mekar.", ["2 MB", "lancar", "tidak ada"], 1, { found: "Ruang kosongnya cuma 2 MB, padahal salinannya perlu 6 MB.",
        choices: [right(causes[0]!), wrong(causes[1]!, "Situs lain lancar dibuka.", net), wrong(causes[2]!, "Tidak ada kode, jadi belum ada yang ditolak.", server)],
        reasons: [wrong("Kode tidak ada", "Itu juga terjadi kalau jaringannya putus.", server), wrong("Sinyal penuh", "Garis sinyal tidak menunjukkan ruang HP.", bars), right("Ruang kosong 2 MB")] }),
      garden("Sekarang melatinya.", ["800 MB", "lancar", "413"], 3, { found: "Kode 413 berarti file-nya terlalu besar untuk server itu.",
        choices: [wrong(causes[0]!, "Ruang kosongnya 800 MB, jauh lebih dari 6 MB.", room), wrong(causes[1]!, "Kodenya datang dari server, jadi jaringannya sampai.", net), right(causes[2]!)],
        reasons: [right("Kode 413"), wrong("Situs lain lancar", "Itu cuma mencoret jaringan. Penolakannya terlihat di kode.", net), wrong("Ruang 800 MB", "Itu cuma mencoret ruang HP.", room)] }),
      garden("Anggreknya juga.", ["800 MB", "gagal", "tidak ada"], 2, { found: "Situs lain juga gagal. Jalur ke luarnya putus, walau garis sinyalnya penuh.",
        choices: [wrong(causes[0]!, "Ruang kosongnya 800 MB, jauh lebih dari 6 MB.", room), right(causes[1]!), wrong(causes[2]!, "Tidak ada kode, jadi belum ada yang ditolak.", server)],
        reasons: [wrong("Ruang 800 MB", "Itu cuma mencoret ruang HP.", room), right("Situs lain gagal"), wrong("Sinyal penuh", "Garis sinyal cuma sampai router. Tidak menunjukkan yang putus.", bars)] }),
    ],
  },
  {
    hint: "Garis 0% dan situs lain gagal? Ganti jalur. Kode 413? Perkecil. Garis 100% tanpa kode? Belum pasti gagal, jadi dicek dulu.",
    same: { ask: "Foto Kakak dan formulir Kakek diputuskan dari bukti, bukan dari tulisan gagal.", more: "Kode dari [server] menentukan. Tanpa kode, lihat sejauh mana kirimannya berangkat.", lesson: ["Foto Kakak", "kode 413,", "perkecil"], today: ["Formulir", "baca bukti,", "baru pilih"] },
    variants: [
      form("Harus hari ini, katanya.", ["100%", "tidak ada", "lancar"], ["Di halaman", "sudah ada"], { found: "Formulirnya ternyata sudah ada di situs. Yang hilang cuma kodenya.",
        choices: [wrong(does[0]!, "Tidak ada kode penolakan. Bisa jadi fotonya sudah tersimpan.", again), right(does[1]!), wrong(does[2]!, "Situs lain lancar, jadi jaringannya sudah jalan.", net)],
        reasons: [wrong("Tulisannya gagal", "Tulisan itu dibuat HP, yang tidak menerima kode.", again), wrong("Situs lain lancar", "Itu belum menunjukkan nasib formulirnya.", net), right("100%, tanpa kode")] }),
      form("Formulir kedua.", ["100%", "413", "lancar"], ["Foto kecil", "kode 201"], { found: "Sesudah diperkecil, kode 201 datang.",
        choices: [right(does[0]!), wrong(does[1]!, "Kode 413 sudah memastikan file-nya tidak disimpan.", server), wrong(does[2]!, "Kodenya sampai ke HP, jadi jaringannya jalan.", net)],
        reasons: [wrong("Garisnya 100%", "Garis cuma menghitung yang berangkat.", again), right("Kode 413"), wrong("Situs lain lancar", "Itu cuma mencoret jaringan.", net)] }),
      form("Yang terakhir.", ["0%", "tidak ada", "gagal"], ["Data seluler", "kode 201"], { found: "Lewat data seluler, kode 201 datang.",
        choices: [wrong(does[0]!, "Garisnya 0%. Belum ada yang berangkat, sekecil apa pun.", server), wrong(does[1]!, "Garisnya 0%, jadi belum mungkin tersimpan. Situs lain pun gagal dibuka.", again), right(does[2]!)],
        reasons: [right("Situs lain gagal"), wrong("Kode tidak ada", "Itu belum menunjukkan bagian mana yang putus.", server), wrong("Fotonya besar", "Belum ada bukti soal ukuran.", server)] }),
    ],
  },
];
