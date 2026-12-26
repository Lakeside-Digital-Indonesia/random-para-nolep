import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { rooms } from "./bagi-kejadian";

const open = ["Proses boleh membaca ruang proses lain di RAM.", "Tiap proses hanya bisa memakai ruangnya sendiri. Sistem operasi menolak yang lain."] as const;
const empty = ["Kotak kosong boleh dipakai siapa saja langsung.", "Kotak kosong harus diminta dulu. Sistem operasi yang memberikannya."] as const;
const grab = ["Proses yang kekurangan ruang mengambil ruang tetangganya.", "Ia meminta kepada sistem operasi, dan yang diberikan hanya kotak yang kosong."] as const;
const grown = ["RAM bertambah kalau aplikasinya perlu lebih.", "Banyaknya kotak tetap. Yang berubah cuma siapa yang memakainya."] as const;
const front = ["Yang dihentikan proses yang sedang tampil.", "Sistem operasi mendahulukan yang sedang dipakai. Yang diam dan tidak tampil lebih mungkin dihentikan."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const paint = (box: number, says: string, owners: string, holds: string, after: [string, string], own: Own): Variant => ({
  ask: `Lukis di tablet Ibu mau menulis W di kotak ${box} di [RAM].`, task: "Apa yang dilakukan sistem operasi?", says, why: "Kenapa begitu?", before: rooms(owners, holds, [], "tablet Ibu"), after: rooms(after[0], after[1], [box], "tablet Ibu"), ...own,
});
const acts = ["Membolehkan", "Menolak", "Menunggu diminta dulu"];
const film = (ask: string, says: string, owners: string, holds: string, after: [string, string], look: number[], own: Own): Variant => ({
  ask, task: "Apa yang dilakukan sistem operasi?", says, why: "Dari mana kamu tahu?", before: rooms(owners, holds, [], "laptop Raka"), after: rooms(after[0], after[1], look, "laptop Raka"), ...own,
});
const gives = ["Memberi kotak kosong", "Menghentikan Peta dulu", "Belum bisa memberi"];

export const bagiCases: Cases = [
  {
    hint: "Cari kotak itu di gambar. Lihat garis di bawahnya: punya siapa, atau masih kosong?",
    same: { ask: "Game dan Lukis sama-sama dibatasi ruangnya sendiri.", more: "Ruang sendiri boleh, ruang lain ditolak, kotak kosong diminta dulu.", lesson: ["Game", "mau baca", "ruang lain"], today: ["Lukis", "cek kotak", "punya siapa"] },
    variants: [
      paint(3, "W untuk warna.", "CCCKKK  ", "SUPUE   ", ["CCCKKK  ", "SUPUE   "], { found: "Ditolak. Kotak 3 ada di ruang Catatan.",
        choices: [wrong(acts[0]!, "Kotak 3 bukan ruang Lukis.", open), right(acts[1]!), wrong(acts[2]!, "Kotak 3 tidak kosong. Meminta pun tidak akan diberi.", empty)],
        reasons: [wrong("Kotaknya sudah penuh", "Bukan soal penuh. Lukis tidak boleh menulis di ruang lain.", open), right("Itu ruang Catatan"), wrong("Lukis tidak tampil", "Yang dilihat pemilik kotaknya, bukan yang tampil.", front)] }),
      paint(6, "Kotak yang ini?", "CCCKKK  ", "SUPUE   ", ["CCCKKK  ", "SUPUEW  "], { found: "Dibolehkan. Kotak 6 ada di ruang Lukis.",
        choices: [right(acts[0]!), wrong(acts[1]!, "Kotak 6 ruang Lukis sendiri.", open), wrong(acts[2]!, "Kotak 6 sudah diberikan ke Lukis.", empty)],
        reasons: [right("Itu ruang Lukis"), wrong("Kotaknya belum ada isi", "Kotak tanpa isi belum tentu bebas. Lihat pemiliknya.", empty), wrong("Ibu yang menyuruh", "Yang dilihat pemilik kotaknya.", open)] }),
      paint(7, "Yang ujung, deh.", "CCCKKK  ", "SUPUEN  ", ["CCCKKKKK", "SUPUENW "], { found: "Lukis meminta dulu, lalu diberi kotak 7 dan 8.",
        choices: [wrong(acts[0]!, "Kotak 7 belum diberikan ke Lukis.", empty), wrong(acts[1]!, "Kotak 7 bukan ruang siapa pun, jadi masih bisa diberikan.", empty), right(acts[2]!)],
        reasons: [wrong("Itu ruang Catatan", "Ruang Catatan cuma kotak 1 sampai 3.", open), wrong("RAM bisa ditambah", "Kotaknya tetap delapan.", grown), right("Masih kosong")] }),
    ],
  },
  {
    hint: "Hitung kotak kosongnya. Kalau kurang, lihat apakah ada proses yang tidak tampil dan sedang diam.",
    same: { ask: "Ruang Catatan dan Video sama-sama bertambah selama berjalan.", more: "Kotak kosong dulu. Kalau tidak ada, proses yang diam bisa dihentikan.", lesson: ["Catatan", "menambah", "KU"], today: ["Video", "hitung", "yang kosong"] },
    variants: [
      film("Video meminta 2 kotak [RAM]. Peta tidak tampil dan sedang diam.", "Videonya panjang.", "VVVPP   ", "12 JL   ", ["VVVPPVV ", "12 JL34 "], [6, 7], { found: "Video diberi kotak 6 dan 7.",
        choices: [right(gives[0]!), wrong(gives[1]!, "Masih ada kotak kosong, jadi Peta tidak perlu dihentikan.", front), wrong(gives[2]!, "Kotak 6 sampai 8 kosong.", grown)],
        reasons: [wrong("Video sedang tampil", "Itu belum cukup. Harus ada kotak kosongnya.", front), right("Ada 3 kotak kosong"), wrong("Kotak 6 dekat Peta", "Letaknya bebas, asal kosong.", grab)] }),
      film("Video tampil dan meminta 2 kotak [RAM]. Peta tidak tampil dan sedang diam.", "Penuh, nih.", "VVVVVVPP", "12345 JL", ["VVVVVVVV", "1234567 "], [7, 8], { found: "Peta dihentikan, lalu ruangnya diberikan ke Video.",
        choices: [wrong(gives[0]!, "Tidak ada kotak kosong.", grown), right(gives[1]!), wrong(gives[2]!, "Bisa, sesudah Peta yang diam dihentikan.", front)],
        reasons: [right("Penuh, dan Peta diam"), wrong("Peta lebih kecil", "Bukan ukurannya. Peta tidak tampil dan sedang diam.", front), wrong("Video mengambil sendiri", "Video tidak bisa mengambil ruang Peta.", grab)] }),
      film("Hanya Video yang berjalan. Ia memakai semua kotak [RAM] dan meminta 2 lagi.", "Rakus juga.", "VVVVVVVV", "12345678", ["VVVVVVVV", "12345678"], [], { found: "Belum bisa. Tidak ada kotak kosong dan tidak ada proses lain.",
        choices: [wrong(gives[0]!, "Semua kotak sudah dipakai Video.", grown), wrong(gives[1]!, "Peta tidak berjalan, jadi tidak ada ruang yang bisa dilepas.", front), right(gives[2]!)],
        reasons: [wrong("Video tidak tampil", "Tampil atau tidak, kotaknya memang habis.", front), wrong("Kotaknya bisa ditambah", "Banyaknya kotak di laptop tetap.", grown), right("Semua dipakai Video")] }),
    ],
  },
];
