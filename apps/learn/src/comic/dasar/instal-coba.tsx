import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { steps } from "./instal-kejadian";

const early = ["Aplikasi yang selesai diunduh langsung terpasang.", "File pemasang masih harus diperiksa, file aplikasinya ditaruh, lalu didaftarkan."] as const;
const order = ["Urutan langkah memasang tidak penting.", "HP memeriksa dulu, baru menaruh file, lalu mendaftarkan aplikasinya."] as const;
const wiped = ["Memperbarui aplikasi menghapus data di dalamnya.", "Memperbarui mengganti file aplikasi. Datanya biasanya tetap ada."] as const;
const safe = ["Data tetap ada walau aplikasinya dicopot.", "Mencopot bisa ikut menghapus datanya. Cek atau simpan dulu di tempat lain."] as const;
const again = ["Aplikasi yang bermasalah harus dicopot lalu dipasang lagi.", "Coba perbarui dulu. Mencopot bisa ikut menghapus datanya."] as const;
const guard = ["File pemasang yang lolos pemeriksaan pasti baik.", "Pemeriksaan melihat pembuat dan keutuhan file, bukan niat pembuatnya."] as const;
const broken = ["File pemasang yang ditahan selalu berbahaya.", "File bisa juga cuma rusak saat diunduh. Baca hasil pemeriksaannya."] as const;
const anyone = ["File pemasang dari siapa saja sama amannya.", "Pasang dari toko aplikasi atau pembuat yang jelas."] as const;

/* 1. What comes after the download. */

const line = (): Experiment => ({
  ask: "Memasang Piano ada empat langkah. Baru langkah 1 yang selesai.", more: "Urutannya dari kiri ke kanan.", task: "Lanjutkan ke langkah 2, periksa.",
  display: steps(1, "Piano"), says: "Masih tiga lagi.",
  moves: [{ label: "Periksa file pemasang", next: () => ({
    feedback: "seen", ask: "HP mengecek siapa pembuatnya dan apakah isinya utuh. File pemasang ini lolos.", task: "Lanjutkan ke langkah 3.",
    display: steps(2, "Piano"), says: "Lolos!",
    moves: [{ label: "Taruh file Piano", next: () => ({
      feedback: "seen", ask: "HP mengambil file Piano dari file pemasang, lalu menaruhnya di penyimpanan.", more: "Piano belum tercatat di daftar aplikasi, jadi ikonnya belum ada.", task: "Lanjutkan ke langkah 4.",
      display: steps(3, "Piano"), says: "Ikonnya mana?",
      moves: [{ label: "Daftarkan Piano", next: () => ({
        feedback: "seen", mood: "Senang", ask: "Piano masuk daftar aplikasi, dan ikonnya muncul.", more: "Sekarang Piano terpasang. Biasanya toko aplikasi menjalankan keempat langkah ini tanpa berhenti.",
        display: steps(4, "Piano"), says: "Akhirnya!",
        moves: [{ label: "Cek HP Raka", next: () => quiz(nexts, "Urutannya: unduh, periksa, taruh file, daftarkan. Cari yang pertama belum selesai.", nextRight) }],
      }) }],
    }) }],
  }) }],
});
const acts = ["Periksa", "Taruh file", "Daftarkan"];
function next(at: 0 | 1 | 2, app: string, says: string, seen: [string, string, string], found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: `Raka sedang memasang ${app}. File pemasangnya sudah diunduh.`, task: "Langkah berikutnya apa?", says, found, after: steps(at+1, app, "Raka"),
    before: sheet([["Pemeriksaan", seen[0]], [`File ${app}`, seen[1]], ["Daftar aplikasi", seen[2]]], [], [`Memasang ${app} di HP Raka`]), choices: acts.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const nexts = [
  next(1, "Catur", "Sampai mana, ya?", ["lolos", "belum ada", "belum ada"], "Pemeriksaannya sudah lolos. Berikutnya menaruh file Catur.",
    [wrong(acts[0]!, "Pemeriksaannya sudah lolos.", order), wrong(acts[2]!, "File Catur belum ada, jadi belum ada yang bisa didaftarkan.", order)]),
  next(2, "Balap", "Kalau Balap?", ["lolos", "sudah ada", "belum ada"], "File Balap sudah ada. Berikutnya mendaftarkannya, supaya punya ikon.",
    [wrong(acts[0]!, "Pemeriksaannya sudah lolos.", order), wrong(acts[1]!, "File Balap sudah ada di penyimpanan.", early)]),
  next(0, "Kamus", "Kamus baru diunduh.", ["belum", "belum ada", "belum ada"], "File pemasangnya belum diperiksa, jadi itu langkah berikutnya.",
    [wrong(acts[1]!, "HP memeriksa dulu sebelum menaruh file apa pun.", order), wrong(acts[2]!, "Belum ada file Kamus yang bisa didaftarkan.", early)]),
];
const nextRight = (now: Round): Experiment => ({ ask: now.found, more: "Unduh, periksa, taruh file, daftarkan. Memasang aplikasi juga sering disebut instal.", display: now.after, says: "Hafal urutannya!", complete: true });

/* 2. Another version, and taking it off. */

const state = (file: string, data: string, look: number[] = [], app = "Piano", whose = "Dini", kept = "Rekaman") =>
  sheet([[`File ${app}`, file], [kept, data]], look, [`${app} di HP ${whose}`]);
const update = (): Experiment => ({
  ask: "Piano versi 1 terpasang. Di dalamnya ada 3 rekaman buatan Dini. Sekarang ada versi 2.", task: "Perbarui Piano ke versi 2.",
  display: state("versi 1", "3"), says: "Rekamanku aman, nggak?",
  moves: [{ label: "Perbarui Piano", next: () => ({
    feedback: "seen", ask: "File Piano diganti dengan versi 2. Rekaman Dini tetap 3.", more: "Memperbarui biasanya tidak menghapus data buatanmu.", task: "Sekarang copot Piano, lalu lihat bedanya.",
    display: state("versi 2", "3", [0]), says: "Masih ada, syukurlah.",
    moves: [{ label: "Copot Piano", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "File Piano terhapus. Rekaman Dini ikut hilang.", more: "Ada aplikasi yang menyimpan datanya di tempat lain juga, jadi tidak selalu begini. Cek dulu sebelum mencopot.",
      display: state("tidak ada", "tidak ada", [0, 1]), says: "Rekamanku!",
      moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Pisahkan dua hal: file aplikasinya dan data di dalamnya. Lihat mana yang diganti atau dihapus.", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Catur versi 1 di HP Raka diperbarui ke versi 2. Skor Raka tetap 90.", task: "Kenapa skornya tetap?", says: "Skornya aman.", before: state("versi 2", "90", [], "Catur", "Raka", "Skor"), after: state("versi 2", "90", [1], "Catur", "Raka", "Skor"),
    choices: [wrong("Skornya ada di versi 2", "File versi 2 dari pembuat Catur. Skor Raka dibuat di HP-nya sendiri.", wiped), wrong("Versi 1 masih dipakai", "File-nya sudah versi 2.", early), right("Cuma file Catur diganti")], found: "Yang diganti file Catur. Skor Raka disimpan terpisah di HP-nya." },
  { ask: "Skor Raka 90. Ia mencopot Catur, lalu memasangnya lagi. Skornya mulai dari 0.", task: "Kenapa skornya hilang?", says: "Yah, dari nol.", before: state("versi 2", "0", [], "Catur", "Raka", "Skor"), after: state("versi 2", "0", [1], "Catur", "Raka", "Skor"),
    choices: [right("Ikut terhapus saat dicopot"), wrong("Versinya diganti", "Versinya tetap sama. Yang menghapus skornya pencopotan.", wiped), wrong("Belum selesai diunduh", "Catur sudah terpasang lagi.", early)], found: "Mencopot menghapus file Catur, dan skor di dalamnya ikut hilang." },
  { ask: "Piano versi 1 terpasang. Versi 2 sudah diunduh, tapi belum dipasang.", task: "Kalau Piano dibuka, versi berapa yang jalan?", says: "Sudah diunduh, kan?", before: state("versi 1", "3"), after: state("versi 1", "3", [0]),
    choices: [wrong("Versi 2", "Versi 2 masih berupa file pemasang.", early), right("Versi 1"), wrong("Tidak bisa dibuka", "File Piano versi 1 masih ada, jadi masih bisa dibuka.", early)], found: "Yang terpasang masih versi 1." },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Memperbarui mengganti file aplikasinya. Mencopot menghapusnya, dan datanya bisa ikut hilang.", display: now.after, says: "Jadi beda, ya.", complete: true });

/* 3. An update that cannot finish, and the action that fits. */

const short = (): Experiment => ({
  ask: "Balap versi 1 di HP Raka mau diperbarui. Ruang penyimpanannya hampir penuh.", task: "Coba perbarui Balap.",
  display: sheet([["File Balap", "versi 1"], ["Ruang kosong", "1 kotak"], ["Versi 2 perlu", "2 kotak"]], [], ["Balap di HP Raka"]), says: "Cukup, nggak, ya?",
  moves: [{ label: "Perbarui Balap", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Pembaruan berhenti di langkah 3. Ruangnya tidak cukup untuk file versi 2.", more: "Balap versi 1 masih ada dan bisa dibuka. HP baru menggantinya kalau versi 2 sudah siap.",
    display: steps(2, "Balap 2", "Raka", true), says: "Untung yang lama aman.",
    moves: [{ label: "Pilih tindakan", next: () => quiz(goals, "Tanya dulu: aplikasinya masih dipakai? Datanya perlu? Pemasangannya sudah selesai?", goalRight) }],
  }) }],
});
const ways = ["Perbarui", "Copot", "Tunggu dulu"];
function goal(at: 0 | 1 | 2, ask: string, says: string, from: [string, string][], to: [string, string][], look: number[], legend: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Tindakan mana yang cocok?", says, found, before: sheet(from, [], [legend]), after: sheet(to, look, [legend]), choices: ways.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const goals = [
  goal(1, "Raka tidak main Karaoke lagi. Rekamannya sudah disalin ke folder Musik. Ia butuh ruang.", "Sudah disalin, ya.", [["File Karaoke", "ada"], ["Salinan rekaman", "ada"]], [["File Karaoke", "tidak ada"], ["Salinan rekaman", "ada"]], [0], "Karaoke di HP Raka", "Karaoke dicopot. Salinan rekamannya tetap ada di folder Musik.",
    [wrong(ways[0]!, "Memperbarui tidak mengosongkan ruang untuk aplikasi yang tidak dipakai.", again), wrong(ways[2]!, "Tidak ada pemasangan yang sedang berjalan.", early)]),
  goal(0, "Tuts do di Piano versi 1 salah bunyi. Versi 2 membetulkannya. Rekaman Dini belum disalin.", "Jangan sampai hilang.", [["File Piano", "versi 1"], ["Rekaman", "3"]], [["File Piano", "versi 2"], ["Rekaman", "3"]], [0], "Piano di HP Dini", "Piano diperbarui ke versi 2. Rekaman Dini biasanya tetap ada.",
    [wrong(ways[1]!, "Rekamannya belum disalin, jadi bisa ikut hilang.", safe), wrong(ways[2]!, "Tuts do tidak berubah selama file-nya masih versi 1.", early)]),
  goal(2, "Unduhan Kamus di HP Ibu selesai, dan HP sedang memeriksanya. Ikonnya belum muncul.", "Ibu mulai cemas.", [["Unduhan", "selesai"], ["Pemeriksaan", "berjalan"]], [["Pemeriksaan", "lolos"], ["Daftar aplikasi", "ada"]], [1], "Kamus di HP Ibu", "Sesudah ditunggu, Kamus terpasang dan ikonnya muncul.",
    [wrong(ways[0]!, "Belum ada Kamus yang terpasang, jadi belum ada yang diperbarui.", early), wrong(ways[1]!, "Kamus belum terpasang, dan pemasangannya masih berjalan.", early)]),
];
const goalRight = (now: Round): Experiment => ({ ask: now.found, more: "Sebelum mencopot, cek datanya. Sebelum mengulang, cek apakah pemasangannya masih berjalan.", display: now.after, says: "Pas!", complete: true });

/* 4. A new case: an installer from someone unknown, and what the check can and cannot tell. */

const gift = (): Experiment => ({
  ask: "Kasus baru. Tante mendapat file pemasang Karaoke dari pengirim yang tidak dikenal.", more: "Aplikasi menjalankan instruksi buatan orang lain di HP-mu.", task: "Lihat hasil pemeriksaan HP.",
  display: sheet([["File pemasang", "Karaoke"], ["Pengirim", "tidak dikenal"]], [], ["HP Tante"]), says: "Dari siapa, ya?", moves: [{ label: "Lihat hasilnya", next: () => quiz(checks, "Baca baris Pembuat dan baris Isi file satu per satu. Cari yang tidak beres.", checkRight) }],
});
const results = ["Pembuatnya tidak jelas", "File-nya tidak utuh", "Keduanya lolos"];
function check(at: 0 | 1 | 2, whose: string, app: string, says: string, seen: [string, string], look: number[], found: string, no: Round["choices"]): Round {
  const others = [...no], show = (rows: number[]) => sheet([["Pembuat", seen[0]], ["Isi file", seen[1]]], rows, [`${app} untuk HP ${whose}`]);
  return { ask: `HP ${whose} memeriksa file pemasang ${app}.`, task: "Apa hasil pemeriksaannya?", says, found, before: show([]), after: show(look), choices: results.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const checks = [
  check(0, "Tante", "Karaoke", "Hmm.", ["tidak dikenal", "utuh"], [0], "Isinya utuh, tapi pembuatnya tidak dikenal. HP menahannya.",
    [wrong(results[1]!, "Isinya utuh. Yang bermasalah baris Pembuat.", broken), wrong(results[2]!, "Pembuatnya tidak dikenal.", guard)]),
  check(1, "Kakek", "Senam", "Dari toko, lho.", ["dikenal", "sebagian hilang"], [1], "Pembuatnya dikenal, tapi sebagian isinya hilang saat diunduh.",
    [wrong(results[0]!, "Pembuatnya dikenal. Yang bermasalah baris Isi file.", broken), wrong(results[2]!, "Sebagian isinya hilang.", guard)]),
  check(2, "Ibu", "Kamus", "Kelihatannya beres.", ["dikenal", "utuh"], [0, 1], "Pembuatnya dikenal dan isinya utuh, jadi bisa dipasang.",
    [wrong(results[0]!, "Pembuatnya dikenal.", broken), wrong(results[1]!, "Isinya utuh.", broken)]),
];
const checkRight = (now: Round): Experiment => ({ ask: now.found, more: "Pemeriksaan melihat pembuat dan keutuhan file. Niat pembuatnya tidak bisa dilihat dari situ.", display: now.after, says: "Jadi tetap hati-hati.",
  moves: [{ label: "Pilih langkah aman", next: () => quiz(cares, "Pilih sumber yang pembuatnya jelas. Kalau ragu, jangan dipasang dulu.", careRight) }] });
const cares: Round[] = [
  { ask: "HP Tante menahan file pemasang Karaoke dari pengirim yang tidak dikenal. Tante tetap mau berkaraoke.", task: "Langkah mana yang aman?", says: "Kasih tahu Tante.", before: sheet([["Pengirim", "tidak dikenal"], ["Pemeriksaan", "ditahan"]], [], ["HP Tante"]), after: sheet([["Sumber", "toko aplikasi"], ["Pembuat", "dikenal"]], [0, 1], ["HP Tante"]),
    choices: [wrong("Kirim ke Raka dulu", "Kalau aplikasinya bermasalah, HP Raka ikut kena.", anyone), right("Cari di toko aplikasi"), wrong("Coba kirim ulang", "Pengirimnya tetap tidak dikenal.", anyone)], found: "Karaoke dicari di toko aplikasi, yang mencantumkan pembuatnya." },
  { ask: "File pemasang Senam di HP Kakek tidak utuh. Kakek mengunduhnya dari toko aplikasi.", task: "Langkah mana yang cocok?", says: "Senam Kakek.", before: sheet([["Sumber", "toko aplikasi"], ["Isi file", "sebagian hilang"]], [], ["HP Kakek"]), after: sheet([["Sumber", "toko aplikasi"], ["Isi file", "utuh"]], [1], ["HP Kakek"]),
    choices: [right("Unduh lagi dari toko"), wrong("Minta file ke orang lain", "File dari orang lain belum tentu dari pembuat yang sama.", anyone), wrong("Copot aplikasi lain", "Aplikasi lain tidak membuat file ini rusak.", broken)], found: "File-nya diunduh lagi, dan sekarang isinya utuh." },
  { ask: "Paman mendapat pesan: “Pasang file ini supaya HP-mu cepat.” Paman tidak kenal pengirimnya.", task: "Langkah mana yang aman?", says: "Buru-buru banget.", before: sheet([["Pengirim", "tidak dikenal"], ["Pembuat", "tidak ditulis"]], [], ["HP Paman"]), after: sheet([["Pengirim", "tidak dikenal"], ["File pemasang", "tidak dipasang"]], [1], ["HP Paman"]),
    choices: [wrong("Pasang lalu lihat hasilnya", "Begitu dibuka, instruksinya sudah dijalankan.", anyone), wrong("Teruskan ke keluarga", "Keluarga Paman jadi mengira file itu aman.", anyone), right("Jangan dipasang")], found: "File itu tidak dipasang. Asalnya tidak jelas, dan Paman tidak memerlukannya." },
];
const careRight = (now: Round): Experiment => ({ ask: now.found, more: "Kenali dulu pembuat dan sumbernya, baru pasang. Kalau ragu, tanya orang yang kamu percaya.", display: now.after, says: "Kenali dulu!", complete: true });

export const InstalCoba = trials("coba", 1, line, update, short, gift);
