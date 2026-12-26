import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { album } from "./bereaksi-kejadian";

const picture = ["Tombol yang tampil pasti sudah bisa dipakai.", "Tombolnya cuma gambar sampai programnya datang dan jalan."] as const;
const rule = ["Tombol tahu sendiri apa yang harus dilakukan.", "Tombol hanya melakukan yang ditulis di program."] as const;
const same = ["Tombol yang diam selalu sama sebabnya.", "Cek programnya: belum datang, berhenti di tengah, atau memang tidak punya aturan."] as const;
const server = ["Semua tombol perlu server.", "Kalau semua yang dibutuhkan sudah ada di HP, tombol bekerja tanpa internet."] as const;
const kept = ["Yang berubah di layar pasti sudah tersimpan.", "Perubahan di layar terjadi di HP. Tersimpan kalau server sudah menerimanya."] as const;
const need = ["Yang perlu disimpan bersama bisa selesai di HP sendiri.", "Yang harus dilihat atau diberi orang lain perlu server."] as const;
const form = ["Tombol yang menunggu isian berarti rusak.", "Program boleh menahan tombol sampai syaratnya terpenuhi."] as const;

/* 1. A page brings a program along, and it says what a press does. */

const files = (code: string, legend: string, look: number[] = []) => sheet([["Isi dan gaya", "sudah datang"], ["Foto", "sudah datang"], ["Program", code]], look, Array.of(legend));
const bringing = (): Experiment => ({
  ask: "[Browser] juga mengunduh program kecil untuk halaman itu, selain tulisan dan foto.", more: "Waktu Dini mulai menekan, belum semuanya datang.", task: "Lihat mana yang belum datang.",
  display: files("?", "File Album Moci"), says: "Ada programnya?",
  moves: [{ label: "Lihat file-nya", next: () => ({
    feedback: "seen", ask: "Programnya masih di jalan. Tombolnya sudah digambar, tapi belum bisa apa-apa.", more: "Seperti gambar tombol di poster.", task: "Tunggu programnya datang.",
    display: files("masih di jalan", "File Album Moci", [2]), says: "Pantas diam.",
    moves: [{ label: "Tunggu programnya", next: () => ({
      feedback: "seen", ask: "Programnya datang, lalu menunggu tekanan. Isinya: kalau Suka ditekan, tambah 1 ke angkanya.", more: "Program di halaman web biasanya ditulis dengan [JavaScript].",
      display: files("sudah jalan", "File Album Moci", [2]), says: "Oh, ada yang menunggu.", moves: [{ label: "Baca aturannya", next: () => quiz(presses, "Cari nama tombolnya di kolom kiri. Ada? Kerjakan yang di kanan. Tidak ada? Tidak terjadi apa-apa.", pressRight) }],
    }) }],
  }) }],
});
const RULES: [string, string][] = [["Suka ditekan", "angka + 1"], ["Malam ditekan", "latar gelap"], ["Tutup ditekan", "foto hilang"]];
const results = ["Latarnya jadi gelap", "Fotonya hilang", "Tidak terjadi apa-apa"];
function press(at: 0 | 1 | 2, name: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: `Program di halaman ini punya tiga aturan. Dini menekan ${name}.`, task: "Apa yang terjadi?", says, found, before: sheet(RULES, [], ["Program Album Moci"]), after: sheet(RULES, at === 2 ? [] : [at + 1], ["Program Album Moci"]), choices: results.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const presses = [
  press(1, "Tutup", "Yang silang, ya.", "Aturan ketiga cocok, jadi fotonya disembunyikan.", [wrong(results[0]!, "Itu aturan untuk tombol Malam.", rule), wrong(results[2]!, "Tutup ada di baris ketiga.", rule)]),
  press(2, "tulisan Album Moci", "Siapa tahu bisa.", "Tidak ada aturan untuk tulisan itu, jadi tidak terjadi apa-apa.", [wrong(results[0]!, "Itu cuma kalau Malam yang ditekan.", rule), wrong(results[1]!, "Itu cuma kalau Tutup yang ditekan.", rule)]),
  press(0, "Malam", "Silau, nih.", "Aturan kedua cocok, jadi latarnya gelap.", [wrong(results[1]!, "Itu aturan untuk tombol Tutup.", rule), wrong(results[2]!, "Malam ada di baris kedua.", rule)]),
];
const pressRight = (now: Round): Experiment => ({ ask: now.found, more: "Program menunggu sesuatu terjadi, lalu menjalankan instruksinya. Ditekan, digeser, atau diketik.", display: now.after, says: "Sesuai aturannya.", complete: true });

/* 2. Three ways for a button to stay silent. */

const state = (code: string, rules: string, look: number[] = [], legend = "Tombol Raka") => sheet([["Tombol", "tampil"], ["Program", code], ["Aturannya", rules]], look, Array.of(legend));
const silent = (): Experiment => ({
  ask: "Sekarang programnya sudah jalan, dan Suka bekerja.", task: "Tekan tombol Bagikan yang baru ditambahkan.",
  display: album("Bagikan", ["Layar HP Dini"]), says: "Tombol baru!",
  moves: [{ label: "Tekan Bagikan", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Bagikan diam, padahal programnya sudah jalan.", more: "Tombolnya sudah ditaruh di halaman, tapi pembuatnya belum menulis aturannya.",
    display: state("sudah jalan", "tidak ada", [2], "Tombol Bagikan"), says: "Yang ini beda sebab.", moves: [{ label: "Cari sebab diam", next: () => quiz(causes, "Baca dari atas. Programnya sudah datang? Jalannya sampai selesai? Baru cek ada tidaknya aturan untuk tombol itu.", causeRight) }],
  }) }],
});
const kinds = ["Programnya belum datang", "Programnya berhenti di tengah", "Aturannya belum ditulis"];
function cause(at: 0 | 1 | 2, code: string, rules: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: "Raka menekan sebuah tombol di halaman lain, dan tombolnya diam.", task: "Apa sebabnya?", says, found, before: state(code, rules), after: state(code, rules, [at === 2 ? 2 : 1]), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const causes = [
  cause(1, "salah di baris 9", "di baris 20", "Ada yang salah.", "Programnya berhenti di baris 9, jadi aturan di baris 20 tidak pernah terpasang.", [wrong(kinds[0]!, "Programnya sudah datang. Kalau belum, barisnya tidak bisa dibaca.", same), wrong(kinds[2]!, "Aturannya ada, di baris 20.", same)]),
  cause(0, "terunduh 40%", "belum terbaca", "Sinyalnya jelek.", "Programnya baru datang sebagian, jadi belum bisa dijalankan.", [wrong(kinds[1]!, "Programnya belum sempat jalan sama sekali.", same), wrong(kinds[2]!, "Belum tahu. Programnya belum lengkap untuk dibaca.", picture)]),
  cause(2, "sudah jalan", "tidak ada", "Jalan, kok.", "Programnya baik-baik saja, tapi tidak punya aturan untuk tombol itu.", [wrong(kinds[0]!, "Programnya sudah jalan.", same), wrong(kinds[1]!, "Programnya jalan sampai selesai.", same)]),
];
const causeRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang bisa kamu lakukan cuma menunggu, atau membuka halamannya sekali lagi.", display: now.after, says: "Diamnya beda-beda.", complete: true });

/* 3. With the internet off it shows which buttons need somebody else. */

const off = (night: string, comment: string, look: number[] = []) => sheet([["Internet", "mati"], ["Tombol Malam", night], ["Kirim komentar", comment]], look, ["Album Moci, sudah terbuka"]);
const cutting = (): Experiment => ({
  ask: "Album Moci sudah terbuka lengkap, termasuk programnya. Sekarang internetnya dimatikan.", more: "Halamannya tidak ditutup.", task: "Tekan tombol Malam.",
  display: off("?", "?"), says: "Masih bisa, nggak?",
  moves: [{ label: "Tekan Malam", next: () => ({
    feedback: "seen", ask: "Latarnya langsung jadi gelap, tanpa internet.", more: "Program dan semua yang dibutuhkan sudah ada di HP Dini.", task: "Sekarang tekan Kirim komentar.",
    display: off("jalan", "?", [1]), says: "Bisa!",
    moves: [{ label: "Kirim komentar", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Yang ini gagal. Programnya jalan, tapi [request]-nya tidak bisa berangkat.", more: "Komentar harus sampai ke server supaya orang lain bisa membacanya.",
      display: off("jalan", "gagal terkirim", [2]), says: "Oh, yang ini butuh server.", moves: [{ label: "Pilah tombol lain", next: () => quiz(sorts, "Tanya: apakah hasilnya cuma untuk layar ini, atau harus sampai ke server? Lalu, apakah layarnya berubah lebih dulu?", sortRight) }],
    }) }],
  }) }],
});
const ways = ["Tetap jalan", "Tidak bisa", "Berubah di layar saja"];
function sort(at: 0 | 1 | 2, ask: string, rows: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (told: boolean) => sheet([["Di layar", told ? rows[0] : "?"], ["Di server", told ? rows[1] : "?"]], told ? [at === 0 ? 0 : 1] : [], ["Internet mati"]);
  return { ask, task: "Apa yang terjadi tanpa internet?", says, found, before: table(false), after: table(true), choices: ways.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const sorts = [
  sort(2, "Dini menekan Suka. Program menaikkan angkanya dulu, lalu mengirimnya ke server.", ["Suka 5", "masih 4"], "Kayaknya berhasil.", "Angkanya naik di layar Dini, tapi server belum tahu.", [wrong(ways[0]!, "Layarnya berubah, tapi kirimannya tidak sampai ke server.", kept), wrong(ways[1]!, "Program menaikkan angkanya dulu sebelum mengirim.", server)]),
  sort(0, "Dini menekan Perbesar huruf. Semua tulisannya sudah ada di layar.", ["huruf besar", "tidak perlu"], "Biar jelas.", "Yang diubah cuma tampilan di HP Dini.", [wrong(ways[1]!, "Tidak ada yang perlu diminta dari server.", server), wrong(ways[2]!, "Memang cuma di layar, dan itu sudah selesai. Tidak ada yang perlu disimpan di server.", server)]),
  sort(1, "Dini menekan Cari foto lama. Foto-foto itu belum pernah diunduh.", ["kosong", "tidak terhubung"], "Moci waktu kecil.", "Fotonya ada di server, dan server tidak bisa dihubungi.", [wrong(ways[0]!, "Foto lamanya belum ada di HP Dini.", need), wrong(ways[2]!, "Tidak ada yang bisa ditampilkan. Fotonya belum ada di HP.", need)]),
];
const sortRight = (now: Round): Experiment => ({ ask: now.found, more: "Mematikan internet sebentar adalah cara mudah untuk tahu mana yang terjadi di HP dan mana di server.", display: now.after, says: "Ketahuan bedanya.", complete: true });

/* 4. A new case: a form whose button does nothing, for three people. */

const entry = (code: string, line: string, fields: string, look: number[] = [], who = "") => sheet([["Program", code], ["Internet", line], ["Isian", fields]], look, [who ? `HP ${who}` : "Belum diperiksa"]);
const contest = (): Experiment => ({
  ask: "Kasus baru. Formulir lomba menggambar punya tombol Daftar. Tiga orang bilang tombolnya rusak.", more: "Aturannya: kalau ada isian kosong, Daftar menolak.", task: "Periksa HP mereka.",
  display: entry("?", "?", "?"), says: "Rusak semua?",
  moves: [{ label: "Periksa HP mereka", next: () => quiz(people, "Baca dari atas. Baris pertama yang bermasalah itulah sebabnya.", personRight) }],
});
const faults = ["Programnya belum datang", "Kirimannya tidak berangkat", "Isiannya belum lengkap"];
function person(at: 0 | 1 | 2, who: string, now: [string, string, string], seen: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: `${who} menekan Daftar. ${seen}`, task: "Apa sebabnya?", says, found, before: entry(...now, [], who), after: entry(...now, [at], who), choices: faults.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const people = [
  person(2, "Kakak", ["sudah jalan", "tersambung", "umur kosong"], "Muncul tulisan merah di sebelah umur.", "Ada tulisan merah.", "Umurnya belum diisi. Tombolnya memang disuruh menolak.", [wrong(faults[0]!, "Tulisan merah itu dibuat programnya, jadi programnya sudah jalan.", form), wrong(faults[1]!, "Programnya belum mencoba mengirim apa pun.", form)]),
  person(0, "Raka", ["terunduh 60%", "lambat", "lengkap"], "Tidak ada yang berubah sama sekali.", "Diam total.", "Programnya belum lengkap, jadi belum ada yang menanggapi tekanan.", [wrong(faults[1]!, "Belum ada program yang bisa mengirimnya.", picture), wrong(faults[2]!, "Isiannya sudah lengkap.", form)]),
  person(1, "Tante", ["sudah jalan", "terputus", "lengkap"], "Muncul tulisan: gagal, coba lagi.", "Ada pesannya.", "Programnya jalan dan isiannya lengkap, tapi internetnya terputus.", [wrong(faults[0]!, "Pesan itu dibuat programnya, jadi programnya sudah jalan.", picture), wrong(faults[2]!, "Isiannya sudah lengkap.", form)]),
];
const personRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau muncul pesan, programnya sudah bekerja.", task: "Sekarang bedakan tempat kejadiannya.", display: now.after, says: "Tombolnya nggak rusak.",
  moves: [{ label: "Bedakan tempatnya", next: () => quiz(places, "Bisa terjadi tanpa internet? Di HP. Cuma server yang tahu atau yang memberi? Di server.", placeRight) }] });
const sides = ["Di HP saja", "Di server saja", "Di HP, lalu di server"];
function side(at: 0 | 1 | 2, ask: string, rows: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (told: boolean) => sheet([["Di HP", told ? rows[0] : "?"], ["Di server", told ? rows[1] : "?"]], told ? at === 2 ? [0, 1] : Array.of(at) : [], ["Formulir lomba"]);
  return { ask, task: "Di mana pekerjaannya terjadi?", says, found, before: table(false), after: table(true), choices: sides.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const places = [
  side(1, "Pendaftaran Kakak mendapat nomor 118, sesudah 117 orang lain.", ["tidak tahu", "menghitung"], "Seratus delapan belas!", "Cuma server yang tahu sudah ada berapa pendaftar.", [wrong(sides[0]!, "HP Kakak tidak tahu pendaftar lain.", need), wrong(sides[2]!, "Nomornya ditentukan server. HP cuma menampilkannya.", need)]),
  side(0, "Kolom umur diisi huruf, dan langsung muncul tulisan: isi dengan angka. Internetnya sedang mati.", ["memeriksa", "tidak ikut"], "Cepat sekali.", "Program di HP memeriksanya sendiri, tanpa internet.", [wrong(sides[1]!, "Internetnya mati, jadi server tidak ikut.", server), wrong(sides[2]!, "Internetnya mati, jadi tidak ada yang sampai ke server.", server)]),
  side(2, "Tante menekan Daftar. Programnya menyusun isian, lalu server menyimpannya.", ["menyusun", "menyimpan"], "Berhasil, Tante!", "HP menyusun dan mengirim, server menyimpan.", [wrong(sides[0]!, "Kalau cuma di HP, panitia tidak melihat pendaftarannya.", need), wrong(sides[1]!, "Yang menyusun dan mengirimnya program di HP.", rule)]),
];
const placeRight = (now: Round): Experiment => ({ ask: now.found, more: "Server biasanya memeriksa isiannya sekali lagi, karena yang di HP bisa saja terlewat.", display: now.after, says: "Kerja sama, ya.", complete: true });

export const BereaksiCoba = trials("coba", 1, bringing, silent, cutting, contest);
