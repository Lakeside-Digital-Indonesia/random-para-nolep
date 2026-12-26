import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { type Block, DELETE, layout, PHOTO, SAVE, TITLE } from "./tulisan-kejadian";

const wait = ["Browser menunggu semua file sebelum menggambar.", "Yang sudah datang digambar dulu. Sisanya menyusul."] as const;
const below = ["Apa pun yang datang belakangan menggeser semuanya.", "Yang bergeser cuma yang letaknya di bawah pendatang baru."] as const;
const room = ["Halaman bergeser karena fotonya terlalu lama.", "Halaman bergeser karena tempatnya belum disediakan. Lama atau cepat tidak menentukan."] as const;
const scroll = ["Menggulir layar meminta halamannya lagi.", "File-nya sudah ada di HP. Browser cuma menggambar bagian yang lain."] as const;
const whole = ["Kalau ada yang berubah, seluruh halaman diminta ulang.", "Browser bisa meminta bagian yang berubah saja, lalu menggambar ulang bagian itu."] as const;
const clumsy = ["Salah tekan selalu salah jarinya.", "Cek dulu apakah ada yang bergeser tepat sebelum ditekan."] as const;
const fix = ["Satu perbaikan cocok untuk semua halaman.", "Cari dulu sebabnya: tempat yang tidak disediakan, tombol yang rapat, atau file yang terlalu besar."] as const;

const legend = ["Layar HP Dini"];
const ROOM: Block = { name: "tempat foto", kind: "room" };

/* 1. Drawn as it comes, and what that does to the rest. */

const stages = (): Experiment => ({
  ask: "Tidak semua file datang bersamaan. Mana yang dulu digambar?", task: "Buka lagi Album Moci, pelan-pelan.",
  display: layout([], legend), says: "Dari awal lagi.",
  moves: [{ label: "Buka halamannya", next: () => ({
    feedback: "seen", ask: "Tulisannya datang duluan dan langsung digambar. Fotonya masih di jalan.", more: "[Browser] tidak menunggu semuanya, supaya kamu bisa mulai membaca.", task: "Tunggu fotonya.",
    display: layout([TITLE, SAVE], legend), says: "Sudah bisa dibaca.",
    moves: [{ label: "Tunggu fotonya", next: () => ({
      feedback: "seen", ask: "Fotonya datang di atas tombol. Simpan turun dari baris 2 ke baris 3.", more: "Halaman digambar bertahap. Yang datang belakangan bisa menggeser yang sudah tampil.",
      display: layout([TITLE, PHOTO, SAVE], legend, { look: "Simpan" }), says: "Oh, didorong turun.",
      moves: [{ label: "Hitung gesernya", next: () => quiz(shifts, "Pendatang baru di atas tombol mendorongnya turun sebanyak barisnya. Kalau di bawah tombol, tombolnya diam.", shiftRight) }],
    }) }],
  }) }],
});
function shift(at: 0 | 1 | 2, ask: string, says: string, from: Block[], to: Block[], found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask, task: "Jadi di baris berapa tombol Simpan?", says, found, before: layout(from, legend, { look: "Simpan" }), after: layout(to, legend, { look: "Simpan" }), choices: [2, 3, 4].map((row, i) => i === at ? right(`Baris ${row}`) : rest.shift()!) };
}
const big: Block = { ...PHOTO, tall: 2 }, note: Block = { name: "Komentar Raka", kind: "text" };
const shifts = [
  shift(2, "Simpan di baris 2. Foto setinggi dua baris datang tepat di atasnya.", "Fotonya besar.", [TITLE, SAVE], [TITLE, big, SAVE], "Simpan turun dua baris, dari 2 ke 4.",
    [wrong("Baris 2", "Fotonya datang di atas Simpan, jadi Simpan terdorong.", below), wrong("Baris 3", "Fotonya setinggi dua baris, bukan satu.", below)]),
  shift(0, "Simpan di baris 2. Komentar Raka datang tepat di bawahnya.", "Raka ikut menulis.", [TITLE, SAVE], [TITLE, SAVE, note], "Simpan tetap di baris 2, karena komentarnya datang di bawahnya.",
    [wrong("Baris 3", "Yang datang di bawah tidak mendorong yang di atasnya.", below), wrong("Baris 4", "Komentarnya cuma satu baris, dan datang di bawah Simpan.", below)]),
  shift(1, "Simpan di baris 2. Komentar Raka datang tepat di atasnya.", "Sekarang di atas.", [TITLE, SAVE], [TITLE, note, SAVE], "Simpan turun satu baris, dari 2 ke 3.",
    [wrong("Baris 2", "Komentarnya datang di atas Simpan, jadi Simpan terdorong.", below), wrong("Baris 4", "Komentarnya cuma satu baris.", below)]),
];
const shiftRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang bergeser cuma yang letaknya di bawah pendatang baru.", display: now.after, says: "Bisa ditebak, ya.", complete: true });

/* 2. A place kept free. */

const kept = (): Experiment => ({
  ask: "Pembuat halaman bisa menulis ukuran fotonya di file isi. Jadi tempatnya diketahui sebelum fotonya datang.", task: "Buka halaman yang sudah dibetulkan.",
  display: layout([], legend), says: "Coba kita lihat.",
  moves: [{ label: "Buka halamannya", next: () => ({
    feedback: "seen", ask: "Tempat fotonya sudah ada, masih kosong. Simpan langsung di baris 4.", task: "Tunggu fotonya.",
    display: layout([TITLE, ROOM, DELETE, SAVE], legend, { look: "Simpan" }), says: "Ada kotak kosongnya.",
    moves: [{ label: "Tunggu fotonya", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Fotonya mengisi tempat itu. Simpan tetap di baris 4.", more: "Tidak ada yang bergeser, walau fotonya datang belakangan.",
      display: layout([TITLE, PHOTO, DELETE, SAVE], legend, { look: "Simpan" }), says: "Aman ditekan!",
      moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Tanya dulu: apakah tempatnya sudah ada sebelum isinya datang?", whyRight) }],
    }) }],
  }) }],
});
const ad: Block = { name: "Iklan", kind: "ad" };
const whys: Round[] = [
  { ask: "Foto di halaman tadi tetap datang belakangan, tapi Simpan tidak bergeser.", task: "Kenapa tidak bergeser?", says: "Padahal sama telatnya.", before: layout([TITLE, PHOTO, DELETE, SAVE], legend), after: layout([TITLE, ROOM, DELETE, SAVE], legend, { look: "tempat foto" }), found: "Tempatnya sudah disediakan sebelum fotonya datang.",
    choices: [wrong("Fotonya lebih kecil", "Fotonya sama, tetap satu baris.", room), right("Tempatnya sudah ada"), wrong("Fotonya lebih cepat", "Fotonya tetap datang belakangan.", room)] },
  { ask: "Iklan datang di antara judul dan Simpan. Tempatnya tidak disediakan.", task: "Apa yang terjadi pada Simpan?", says: "Iklan nyelip.", before: layout([TITLE, SAVE], legend), after: layout([TITLE, ad, SAVE], legend, { look: "Simpan" }), found: "Simpan terdorong turun ke baris 3.",
    choices: [right("Turun satu baris"), wrong("Tetap di tempatnya", "Tidak ada tempat kosong untuk iklannya, jadi yang di bawahnya terdorong.", below), wrong("Tertutup iklan", "Iklannya tidak menimpa. Ia mendorong yang di bawahnya.", below)] },
  { ask: "Tempat foto sudah disediakan, tapi fotonya gagal datang.", task: "Apa yang tampak?", says: "Fotonya nggak ada?", before: layout([TITLE, ROOM, SAVE], legend), after: layout([TITLE, ROOM, SAVE], legend, { look: "tempat foto" }), found: "Tempatnya tetap ada, kosong. Yang lain tidak bergeser.",
    choices: [wrong("Simpan naik lagi", "Tempatnya tetap dipegang, jadi Simpan diam.", room), wrong("Halamannya tidak tampil", "Tulisan dan tombolnya sudah digambar lebih dulu.", wait), right("Kotak kosong")] },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Menyediakan tempat adalah tugas pembuat halaman. Pengunjung tidak bisa mengaturnya.", display: now.after, says: "Jadi bukan salah jariku.", complete: true });

/* 3. Drawing again is not asking again. */

const tally = (requests: string, seen: string, likes: string, look: number[] = []) => sheet([["Yang tampak", seen], ["Suka", likes], ["Request", requests]], look, ["Album Moci di HP Dini"]);
const move = (): Experiment => ({
  ask: "Album Moci panjang, dan baru bagian atasnya yang tampak. Semua file-nya sudah datang lewat 5 [request].", task: "Gulir ke bawah, lalu lihat jumlah request-nya.",
  display: tally("5", "bagian atas", "7"), says: "Masih ada di bawah.",
  moves: [{ label: "Gulir ke bawah", next: () => ({
    feedback: "seen", ask: "Bagian bawahnya digambar. Jumlah request-nya tetap 5.", more: "File-nya sudah ada di HP. Ada juga halaman yang sengaja menunda foto bawahnya sampai kamu menggulir.", task: "Sekarang tekan Suka.",
    display: tally("5", "bagian bawah", "7", [0, 2]), says: "Nggak minta lagi.",
    moves: [{ label: "Tekan Suka", next: () => ({
      feedback: "seen", ask: "Angkanya jadi 8. Yang dikirim cuma satu request kecil.", more: "Browser menggambar ulang angka itu saja. Judul dan fotonya tidak diminta lagi.",
      display: tally("6", "bagian bawah", "8", [1, 2]), says: "Cuma angkanya.",
      moves: [{ label: "Cek yang lain", next: () => quiz(works, "Apa yang baru? Tidak ada: gambar ulang saja. Sebagian kecil: minta bagian itu. Refresh: minta halamannya lagi.", workRight) }],
    }) }],
  }) }],
});
const does = ["Gambar ulang saja", "Minta sebagian kecil", "Minta semuanya lagi"];
function job(at: 0 | 1 | 2, ask: string, says: string, rows: [string, string], found: string, no: Round["choices"]): Round {
  const rest = [...no], show = (told: boolean) => sheet([["Yang baru", rows[0]], ["Yang diminta", told ? rows[1] : "?"]], told ? [1] : [], ["Album Moci"]);
  return { ask, task: "Apa yang dikerjakan browser?", says, found, before: show(false), after: show(true), choices: does.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const works = [
  job(1, "Halaman sedang terbuka. Satu komentar baru dari Raka muncul di bawah foto.", "Raka cepat juga.", ["1 komentar", "itu saja"], "Browser meminta komentar barunya saja.",
    [wrong(does[0]!, "Komentar itu belum ada di HP Dini, jadi harus diminta.", scroll), wrong(does[2]!, "Judul dan fotonya sudah ada. Tidak perlu diminta lagi.", whole)]),
  job(2, "Dini menekan [refresh] karena mau melihat halaman yang paling baru.", "Dari awal lagi.", ["mungkin semuanya", "semuanya"], "Halamannya diminta lagi, mulai dari file isinya.",
    [wrong(does[0]!, "Refresh memang meminta halamannya lagi.", scroll), wrong(does[1]!, "Browser belum tahu bagian mana yang berubah, jadi mulai dari file isinya.", whole)]),
  job(0, "Dini menggulir kembali ke atas. Bagian atas itu sudah pernah tampil.", "Balik ke atas.", ["tidak ada", "tidak ada"], "Tidak ada yang diminta. Browser cuma menggambar bagian atasnya lagi.",
    [wrong(does[1]!, "Bagian atasnya sudah ada di HP.", scroll), wrong(does[2]!, "Menggulir tidak sama dengan refresh.", scroll)]),
];
const workRight = (now: Round): Experiment => ({ ask: now.found, more: "Menggambar itu pekerjaan di HP. Meminta itu perjalanan ke server. Keduanya tidak selalu terjadi bersama.", display: now.after, says: "Beda pekerjaan.", complete: true });

/* 4. A new case: who moved, and what the maker of the page can do. */

const shop = (): Experiment => ({
  ask: "Kasus baru. Di halaman toko, tiga orang mengeluh: “Aku menekan Bayar, yang terbuka malah iklan.”", more: "Toko mencatat apa yang tampil tiap detik.", task: "Baca catatannya.",
  display: layout([{ name: "Toko Layang", kind: "text" }, { name: "Bayar", kind: "button" }], ["Halaman toko"]), says: "Persis seperti aku!",
  moves: [{ label: "Baca catatannya", next: () => quiz(logs, "Lihat apa yang terjadi tepat sebelum ditekan. Ada yang baru datang? Ada yang menekan refresh? Atau tidak ada?", logRight) }],
});
const reasons = ["Iklannya datang belakangan", "Halamannya di-refresh", "Jarinya meleset"];
function log(at: 0 | 1 | 2, whose: string, rows: [string, string, string], says: string, found: string, no: Round["choices"]): Round {
  const rest = [...no], show = (look: number[]) => sheet([["Detik 1", rows[0]], ["Detik 2", rows[1]], ["Detik 3", rows[2]]], look, [`Yang terjadi di HP ${whose}`]);
  return { ask: `${whose} menekan Bayar, tapi yang terbuka iklan.`, task: "Apa yang terjadi?", says, found, before: show([]), after: show([1]), choices: reasons.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const logs = [
  log(2, "Kakek", ["Bayar dan iklan tampil", "tidak ada yang baru", "iklan ditekan"], "Kakek ngotot.", "Tidak ada yang bergeser. Iklannya sudah di situ sejak detik 1, tepat di sebelah Bayar.",
    [wrong(reasons[0]!, "Iklannya sudah tampil sejak detik 1.", clumsy), wrong(reasons[1]!, "Tidak ada yang menekan refresh.", clumsy)]),
  log(0, "Tante", ["Bayar tampil", "iklan masuk di atasnya", "iklan ditekan"], "Tante kesal.", "Iklannya masuk di detik 2 dan mendorong Bayar turun, tepat sebelum Tante menekan.",
    [wrong(reasons[1]!, "Tidak ada yang menekan refresh.", clumsy), wrong(reasons[2]!, "Yang berpindah tombolnya, bukan jarinya.", clumsy)]),
  log(1, "Paman", ["semuanya tampil", "refresh ditekan", "iklan digambar dulu"], "Paman nggak sabar.", "Paman menekan refresh. Halamannya digambar dari awal, dan iklannya kebetulan duluan.",
    [wrong(reasons[0]!, "Iklannya sudah tampil sejak detik 1. Yang membuatnya digambar lagi refresh.", clumsy), wrong(reasons[2]!, "Halamannya sedang digambar ulang saat ditekan.", clumsy)]),
];
const logRight = (now: Round): Experiment => ({ ask: now.found, more: "Keluhannya sama, sebabnya berbeda. Sekarang bantu pembuat halamannya.", display: now.after, says: "Untung dicatat, ya.",
  moves: [{ label: "Bantu pembuatnya", next: () => quiz(repairs, "Bergeser? Sediakan tempat. Terlalu rapat? Beri jarak. Terlalu lama? Kecilkan file-nya.", repairRight) }] });
const tools = ["Kecilkan fotonya", "Sediakan tempatnya", "Beri jarak tombolnya"];
function repair(at: 0 | 1 | 2, ask: string, says: string, was: [string, string], then: string, found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask, task: "Perbaikan mana yang cocok?", says, found, before: sheet([was], [], ["Halaman toko"]), after: sheet([[was[0], then]], [0], ["Sesudah diperbaiki"]), choices: tools.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const repairs = [
  repair(1, "Iklan masuk belakangan dan mendorong tombol Bayar turun.", "Kasus Tante.", ["Bayar", "pindah baris"], "diam di tempat", "Tempat iklannya disediakan, jadi Bayar tidak bergeser.",
    [wrong(tools[0]!, "Iklan yang kecil pun mendorong kalau tempatnya belum ada.", fix), wrong(tools[2]!, "Jarak tidak menahan tombol yang terdorong.", fix)]),
  repair(2, "Tombol Bayar menempel pada iklan. Tidak ada yang bergeser, tapi banyak yang salah tekan.", "Kasus Kakek.", ["Bayar dan iklan", "menempel"], "berjauhan", "Tombolnya diberi jarak, jadi lebih mudah ditekan dengan tepat.",
    [wrong(tools[0]!, "Ukuran file fotonya tidak mengubah letak tombol.", fix), wrong(tools[1]!, "Tempatnya sudah ada sejak awal. Yang kurang jaraknya.", fix)]),
  repair(0, "Tempat foto sudah disediakan. Fotonya baru muncul sesudah 20 detik, karena ukurannya 12 MB.", "Lama banget.", ["Foto muncul", "detik 20"], "detik 1", "Fotonya dikecilkan, jadi datang jauh lebih cepat.",
    [wrong(tools[1]!, "Tempatnya sudah ada. Yang lama kirimannya.", fix), wrong(tools[2]!, "Jarak tombol tidak mempercepat foto.", fix)]),
];
const repairRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau kamu nanti membuat halaman, sediakan tempat untuk yang datang belakangan.", display: now.after, says: "Kucatat!", complete: true });

export const TulisanCoba = trials("coba", 1, stages, kept, move, shop);
