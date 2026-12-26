import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { HOME, type Inside, inside, off, type Row, SYSTEM } from "./boot-kejadian";

const order = ["Tahap menyalakan HP boleh berjalan dalam urutan apa saja.", "Program kecil dulu, lalu pemeriksaan, lalu sistem operasi disalin, lalu proses pertama."] as const;
const self = ["Sistem operasi bisa menyalin dirinya sendiri dari penyimpanan.", "Ia belum berjalan. Program kecil di chip yang mengatur penyalinannya."] as const;
const lasting = ["Isi RAM tetap ada saat HP mati.", "RAM kosong tanpa listrik. Yang tetap ada isi chip dan penyimpanan."] as const;
const broken = ["HP yang tidak menyala pasti penyimpanannya rusak.", "Cari tahap terakhir yang berhasil. Sebabnya ada di tahap sesudahnya."] as const;
const lost = ["Mematikan HP menghapus isi penyimpanan.", "Yang disimpan tetap ada. Yang hilang isi RAM."] as const;
const resume = ["Semua aplikasi yang tadi berjalan pasti langsung berjalan lagi.", "Prosesnya harus dimulai lagi. File aplikasinya tetap ada di penyimpanan."] as const;

const lit: Inside = { ...off, screen: "Logo" };
const copied: Inside = { ...lit, ram: [SYSTEM] };
const ready: Inside = { ...off, screen: HOME, ram: [SYSTEM, HOME] };

/* 1. From the chip to the home screen. */

const line = (): Experiment => ({
  ask: "Di chip ada program kecil. Ia tersimpan tetap, jadi masih ada walau HP mati.", more: "Begitu ada listrik, [CPU] selalu mulai dari program itu.", task: "Jalankan program kecilnya.",
  display: inside(lit, ["chip"]), says: "Kecil tapi pertama.",
  moves: [{ label: "Jalankan", next: () => ({
    feedback: "seen", ask: "Program kecil memeriksa bagian penting, misalnya [RAM] dan penyimpanan. Semuanya siap.", task: "Lanjutkan ke tahap berikutnya.",
    display: inside(lit, ["ram", "disk"]), says: "Dicek dulu, ya.",
    moves: [{ label: "Salin sistem operasi", next: () => ({
      feedback: "seen", ask: "Program kecil menyuruh CPU menyalin sistem operasi dari penyimpanan ke RAM.", more: "Yang di penyimpanan tidak hilang.", task: "Lanjutkan ke tahap terakhir.",
      display: inside(copied, ["ram"]), says: "RAM-nya mulai terisi.",
      moves: [{ label: "Mulai proses pertama", next: () => ({
        feedback: "seen", mood: "Senang", ask: "Sistem operasi memulai proses pertama, dan tak lama kemudian layar utama muncul.", more: "Istilahnya [boot], dari HP dinyalakan sampai siap dipakai.",
        display: inside(ready, ["screen", "ram"]), says: "Nyala!",
        moves: [{ label: "Cek HP lain", next: () => quiz(nexts, "Urutannya: program kecil, periksa, salin sistem operasi, proses pertama. Lihat isi RAM.", nextRight) }],
      }) }],
    }) }],
  }) }],
});
const stages = ["Periksa bagian penting", "Salin sistem operasi", "Mulai proses pertama"];
function next(at: 0 | 1 | 2, whose: string, ask: string, says: string, before: Inside, after: Inside, look: Row[], found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask, task: "Tahap berikutnya apa?", says, found, before: inside(before, [], whose), after: inside(after, look, whose), choices: stages.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const nexts = [
  next(1, "HP Raka", "HP Raka sedang boot. Pemeriksaannya selesai, dan RAM masih kosong.", "HP Raka lambat juga.", lit, copied, ["ram"], "Berikutnya sistem operasi disalin ke RAM.",
    [wrong(stages[0]!, "Pemeriksaannya sudah selesai.", order), wrong(stages[2]!, "Sistem operasi belum ada di RAM, jadi belum bisa memulai proses.", order)]),
  next(2, "HP Ibu", "HP Ibu sedang boot. Sistem operasi sudah ada di RAM, tapi layarnya masih logo.", "Kalau HP Ibu?", copied, ready, ["screen", "ram"], "Berikutnya proses pertama dimulai, lalu layar utama muncul.",
    [wrong(stages[0]!, "Pemeriksaan dilakukan sebelum sistem operasi disalin.", order), wrong(stages[1]!, "Sistem operasi sudah ada di RAM.", order)]),
  next(0, "HP Kakek", "HP Kakek baru dinyalakan. Program kecil di chip baru mulai berjalan.", "Baru mulai, nih.", off, lit, ["ram", "disk"], "Berikutnya program kecil memeriksa bagian penting.",
    [wrong(stages[1]!, "RAM dan penyimpanannya diperiksa dulu.", order), wrong(stages[2]!, "Sistem operasi belum berjalan, jadi belum ada proses.", order)]),
];
const nextRight = (now: Round): Experiment => ({ ask: now.found, more: "Tiap tahap menyiapkan tahap sesudahnya, jadi urutannya tidak bisa dibalik.", display: now.after, says: "Seperti estafet.", complete: true });

/* 2. Without the first one, nobody tells the CPU to read anything. */

const none: Inside = { ...off, chip: [] };
const without = (): Experiment => ({
  ask: "Sistem operasi utuh di penyimpanan. Untuk percobaan, program kecil di chip dihilangkan dulu.", task: "Nyalakan HP latihan ini.",
  display: inside(none, ["chip"]), says: "Bisa nyala, nggak?",
  moves: [{ label: "Nyalakan HP", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Layarnya tetap gelap, dan RAM tetap kosong.", more: "Sistem operasi ada, tapi tidak ada yang menyuruh CPU membaca penyimpanan.", task: "Kembalikan program kecilnya, lalu coba lagi.",
    display: inside(none, ["ram"]), says: "Gelap total.",
    moves: [{ label: "Kembalikan programnya", next: () => ({
      feedback: "seen", ask: "Sekarang sistem operasi disalin ke RAM, dan layar utama muncul.", more: "Isi penyimpanannya sama seperti tadi. Yang berbeda cuma isi chip.",
      display: inside(ready, ["chip"]), says: "Ternyata itu kuncinya.",
      moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Tanya dulu: saat HP baru dinyalakan, apa yang sudah berjalan, dan tempat mana yang masih ada isinya?", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Sistem operasi ada di penyimpanan, tapi tidak bisa menyalin dirinya sendiri ke RAM.", task: "Kenapa tidak bisa?", says: "Kan sudah ada?", before: inside(none), after: inside(off, ["chip"]),
    choices: [right("Ia belum berjalan"), wrong("RAM-nya penuh", "RAM malah kosong saat HP baru dinyalakan.", lasting), wrong("Penyimpanannya rusak", "Isi penyimpanannya utuh. Belum ada yang membacanya.", broken)], found: "Sistem operasi belum berjalan, jadi perlu disalin oleh program kecil." },
  { ask: "Program kecil disimpan di chip, bukan di RAM.", task: "Kenapa tidak di RAM saja?", says: "RAM kan cepat.", before: inside(off), after: inside(off, ["ram", "chip"]),
    choices: [wrong("RAM terlalu kecil", "Programnya kecil. Masalahnya bukan ukuran.", lasting), right("RAM kosong saat HP mati"), wrong("RAM cuma untuk aplikasi", "Sistem operasi juga dijalankan dari RAM.", self)], found: "Isi RAM hilang saat HP mati. Isi chip tetap ada." },
  { ask: "Program kecil disimpan di chip, bukan di penyimpanan.", task: "Kenapa tidak di penyimpanan saja?", says: "Kan tetap ada juga?", before: inside(off), after: inside(off, ["chip", "disk"]),
    choices: [wrong("Penyimpanan ikut kosong", "Isi penyimpanan tetap ada saat HP mati.", lost), wrong("Sistem operasi menolak", "Sistem operasi belum berjalan, jadi belum bisa menolak apa pun.", self), right("Belum ada yang membaca")], found: "Penyimpanan baru dibaca kalau ada yang menyuruh. CPU sendiri selalu mulai dari chip." },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Jadi harus ada program kecil di tempat yang tetap berisi dan langsung dibaca CPU.", display: now.after, says: "Pantas di chip.", complete: true });

/* 3. What is there again after the phone was off. */

const busy: Inside = { screen: "Game", ram: [SYSTEM, "Lagu", "Game"], disk: [SYSTEM, "Foto"], chip: off.chip };
const again = (): Experiment => ({
  ask: "HP Dini menyala. Proses Lagu dan Game berjalan di RAM.", task: "Matikan HP, lalu lihat apa yang tersisa.",
  display: inside(busy), says: "Sampai besok.",
  moves: [{ label: "Matikan HP", next: () => ({
    feedback: "seen", ask: "RAM kosong. Isi penyimpanan dan chip tetap ada.", task: "Nyalakan lagi.",
    display: inside(off, ["ram"]), says: "RAM-nya bersih.",
    moves: [{ label: "Nyalakan lagi", next: () => ({
      feedback: "seen", ask: "Boot berjalan dari awal, lalu layar utama muncul. Lagu dan Game belum berjalan.", more: "Di HP sungguhan, sebagian aplikasi bisa dijalankan sendiri oleh sistem operasi.",
      display: inside(ready, ["ram"]), says: "Mulai dari awal.",
      moves: [{ label: "Cek yang lain", next: () => quiz(keeps, "Tadi ada di mana? Yang di penyimpanan tetap ada. Yang cuma di RAM hilang.", keepRight) }],
    }) }],
  }) }],
});
const fates = ["Masih ada", "Hilang", "Ada, belum berjalan"];
function keep(at: 0 | 1 | 2, ask: string, task: string, says: string, rows: [string, string][], after: [string, string][], found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask, task, says, found, before: sheet(rows, [], ["Sebelum HP dimatikan"]), after: sheet(after, [after.length-1], ["Sesudah HP dinyalakan"]), choices: fates.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const keeps = [
  keep(1, "Dini menggambar di Lukis dan belum menyimpannya. HP mati, lalu dinyalakan lagi.", "Bagaimana gambarnya?", "Belum kusimpan!", [["Gambar di RAM", "ada"], ["Gambar di Simpan", "tidak ada"]], [["Gambar di Simpan", "tidak ada"], ["Gambar di RAM", "tidak ada"]], "Gambarnya cuma ada di RAM, jadi hilang saat HP mati.",
    [wrong(fates[0]!, "Gambarnya belum disimpan, dan RAM kosong saat HP mati.", lasting), wrong(fates[2]!, "Gambar bukan aplikasi. Isinya sudah tidak ada di mana pun.", lasting)]),
  keep(0, "Foto Moci sudah disimpan. HP mati, lalu dinyalakan lagi.", "Bagaimana foto Moci?", "Fotonya aman?", [["Foto di Simpan", "ada"]], [["Foto di Simpan", "ada"]], "Foto Moci ada di penyimpanan, jadi tetap ada.",
    [wrong(fates[1]!, "Penyimpanan tidak kosong saat HP mati.", lost), wrong(fates[2]!, "Foto tidak berjalan. Ia disimpan, lalu dibuka saat perlu.", resume)]),
  keep(2, "Raka memutar Lagu. HP-nya mati, lalu dinyalakan lagi.", "Bagaimana aplikasi Lagu?", "Lagunya lanjut?", [["Proses Lagu", "berjalan"], ["File Lagu", "ada"]], [["File Lagu", "ada"], ["Proses Lagu", "belum ada"]], "File Lagu masih ada, tapi prosesnya belum dimulai lagi.",
    [wrong(fates[0]!, "File-nya ada, tapi prosesnya hilang bersama isi RAM.", resume), wrong(fates[1]!, "File Lagu masih ada di penyimpanan.", lost)]),
];
const keepRight = (now: Round): Experiment => ({ ask: now.found, more: "Boot mengisi RAM lagi dari awal. Yang sudah disimpan tetap bisa dibuka.", display: now.after, says: "Simpan itu penting.", complete: true });

/* 4. A new case: a phone that stops at the logo, read stage by stage. */

const logo = (): Experiment => ({
  ask: "Kasus baru. HP Kakek berhenti di logo dan tidak pernah sampai ke layar utama.", more: "Tukang servis membaca catatan tahap boot-nya.", task: "Lihat catatan itu.",
  display: inside(lit, ["screen"], "HP Kakek"), says: "Foto Kakek ada di situ.", moves: [{ label: "Lihat catatan", next: () => quiz(stops, "Baca dari atas ke bawah. Cari baris terakhir yang selesai sebelum ada yang belum.", stopRight) }],
});
const marks = ["Program kecil", "Pemeriksaan", "Salin sistem operasi"];
function stop(at: 0 | 1 | 2, whose: string, says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no], rows = [...marks, "Proses pertama"].map((name, i): [string, string] => [name, i <= at ? "selesai" : i === at + 1 ? "gagal" : "belum"]);
  return { ask: `HP ${whose} berhenti di logo. Catatannya dibaca dari atas ke bawah.`, task: "Tahap mana yang terakhir berhasil?", says, found, before: sheet(rows, [], [`Boot di HP ${whose}`]), after: sheet(rows, Array.of(at), [`Boot di HP ${whose}`]), choices: marks.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const stops = [
  stop(1, "Kakek", "Ada yang gagal.", "Pemeriksaan selesai, lalu penyalinan sistem operasi gagal.", [wrong(marks[0]!, "Itu berhasil, tapi masih ada tahap sesudahnya yang berhasil juga.", order), wrong(marks[2]!, "Justru tahap itu yang gagal.", broken)]),
  stop(2, "Tante", "HP Tante juga.", "Sistem operasi sudah disalin, lalu proses pertama gagal dimulai.", [wrong(marks[0]!, "Itu berhasil, tapi masih ada tahap sesudahnya yang berhasil juga.", order), wrong(marks[1]!, "Sesudah pemeriksaan, penyalinan juga berhasil.", order)]),
  stop(0, "Paman", "Kalau HP Paman?", "Program kecil berjalan, lalu pemeriksaannya gagal.", [wrong(marks[1]!, "Justru tahap itu yang gagal.", broken), wrong(marks[2]!, "Tahap itu belum sempat dimulai.", order)]),
];
const stopRight = (now: Round): Experiment => ({ ask: now.found, more: "Gejalanya sama-sama berhenti di logo, tapi tahap yang gagal bisa berbeda.", display: now.after, says: "Sekarang lebih jelas.",
  moves: [{ label: "Cari yang diperiksa", next: () => quiz(looks, "Apa yang dikerjakan tahap yang gagal? Bagian yang dipakai tahap itu yang diperiksa dulu.", lookRight) }] });
const parts = ["RAM", "Penyimpanan", "Sistem operasi"];
function check(at: 0 | 1 | 2, whose: string, ask: string, says: string, rows: [string, string][], found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask, task: "Apa yang diperiksa dulu?", says, found, before: sheet(rows, [], [`Boot di HP ${whose}`]), after: sheet([...rows, ["Diperiksa dulu", parts.at(at)!]], [rows.length], [`Boot di HP ${whose}`]), choices: parts.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const looks = [
  check(1, "Kakek", "Di HP Kakek, RAM siap dan pemeriksaan selesai. Penyimpanannya tidak bisa dibaca saat menyalin.", "Menyalin dari mana?", [["RAM", "siap"], ["Membaca Simpan", "gagal"]], "Penyimpanan diperiksa dulu, karena sistem operasi dibaca dari situ.",
    [wrong(parts[0]!, "RAM sudah siap saat diperiksa.", broken), wrong(parts[2]!, "Sistem operasinya belum sempat berjalan.", self)]),
  check(0, "Paman", "Di HP Paman, program kecil berjalan. Lalu pemeriksaan mencatat bahwa RAM tidak siap.", "RAM-nya kenapa?", [["Program kecil", "berjalan"], ["RAM", "tidak siap"]], "RAM diperiksa dulu, karena pemeriksaan berhenti di situ.",
    [wrong(parts[1]!, "Penyimpanan belum sempat dibaca.", broken), wrong(parts[2]!, "Sistem operasi belum disalin, jadi belum berjalan.", self)]),
  check(2, "Tante", "Di HP Tante, sistem operasi sudah ada di RAM. Ia berhenti sebelum memulai proses pertama.", "Sudah disalin, padahal.", [["Di RAM", SYSTEM], ["Proses pertama", "gagal"]], "Sistem operasi diperiksa dulu, karena ia yang memulai proses pertama.",
    [wrong(parts[0]!, "RAM sudah berisi sistem operasi, jadi bisa dipakai.", broken), wrong(parts[1]!, "Penyimpanan sudah berhasil dibaca saat menyalin.", broken)]),
];
const lookRight = (now: Round): Experiment => ({ ask: now.found, more: "Serahkan ke tukang servis, dan bilang isinya perlu dijaga. Jangan memilih menu yang menghapus data.", display: now.after, says: "Fotonya harus selamat.", complete: true });

export const BootCoba = trials("coba", 1, line, without, again, logo);
