import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { greet } from "./ingat-kejadian";

const person = ["Situs mengenali orangnya.", "Situs membaca cookie di browser itu, bukan mengenali orangnya."] as const;
const shared = ["Semua browser di satu HP berbagi cookie.", "Tiap browser menyimpan cookie-nya sendiri."] as const;
const power = ["Cookie hilang waktu HP dimatikan.", "Cookie disimpan di penyimpanan, jadi bertahan sampai dihapus atau habis waktunya."] as const;
const gone = ["Menghapus cookie menghapus juga yang ada di situs.", "Cookie ada di browser. Kiriman dan akun ada di situs."] as const;
const every = ["Situs bisa membaca cookie milik situs lain.", "Browser hanya menunjukkan cookie kepada situs yang menaruhnya."] as const;
const near = ["Nama yang mirip pasti situs yang sama.", "Satu huruf yang berbeda sudah situs lain, jadi cookie-nya juga lain."] as const;
const broad = ["Hapus saja semuanya, hasilnya sama.", "Pilih yang seperlunya. Cookie satu situs, semua cookie, dan akun itu tiga hal berbeda."] as const;

const jar = (rows: [string, string][], legend: string, look: number[] = []) => sheet(rows, look, Array.of(legend));
const CLUB: [string, string] = ["klub-moci.contoh", "nama: Dini"], NONE: [string, string] = ["klub-moci.contoh", "tidak ada"];

/* 1. A small note, and where it lies. */

const inside = (): Experiment => ({
  ask: "[Browser] Dini bernama Jelajah. Waktu Dini mengisi namanya, Klub Moci menaruh catatan kecil di situ.", task: "Lihat catatannya di HP Dini.",
  display: jar([["Catatan di Jelajah", "?"]], "HP Dini"), says: "Ada catatan?",
  moves: [{ label: "Lihat catatannya", next: () => ({
    feedback: "seen", ask: "Isinya pendek: nama Dini. Catatan seperti ini disebut [cookie].", more: "Kata cookie arti biasanya kue kering. Di sini cuma catatan, tidak ada kuenya.", task: "Bandingkan dengan HP Ibu.",
    display: jar([CLUB], "Cookie di HP Dini", [0]), says: "Kukira kue beneran.",
    moves: [{ label: "Lihat HP Ibu", next: () => ({
      feedback: "seen", ask: "Di HP Ibu tidak ada cookie dari Klub Moci. Jadi situsnya tidak tahu siapa yang datang.", more: "Tiap halaman dibuka, browser menunjukkan cookie-nya. Dari situlah sapaannya.",
      display: jar([NONE], "Cookie di HP Ibu", [0]), says: "Oh, catatannya di HP-ku.", moves: [{ label: "Tebak sapaannya", next: () => quiz(hellos, "Cari cookie Klub Moci di browser yang sedang dipakai. Ada? Sapaannya memakai nama di situ. Tidak ada? Halo, siapa?", helloRight) }],
    }) }],
  }) }],
});
const words = ["Halo, Dini!", "Halo, siapa?", "Halo, Ibu!"];
function hello(at: 0 | 1 | 2, ask: string, where: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Apa sapaannya?", says, found, before: jar([where, ["Cookie Klub Moci", ["nama: Dini", "tidak ada", "nama: Ibu"][at]!]], "Yang dipakai"), after: greet(words[at]!, where[1]), choices: words.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const hellos = [
  hello(1, "Dini mencoba browser lain di HP-nya sendiri, namanya Selancar. Ia membuka Klub Moci.", ["Browser", "Selancar, HP Dini"], "HP-nya sama, kan?", "Di Selancar belum ada cookie dari Klub Moci.", [wrong(words[0]!, "Cookie-nya ada di Jelajah. Selancar tidak punya.", shared), wrong(words[2]!, "Ibu belum pernah mengisi nama di Selancar.", person)]),
  hello(2, "Ibu mengisi namanya di HP Ibu. Dini meminjam HP itu, lalu membuka Klub Moci.", ["Browser", "Jelajah, HP Ibu"], "Yang pegang aku.", "Cookie di HP Ibu berisi nama Ibu, siapa pun yang memegangnya.", [wrong(words[0]!, "Situsnya tidak melihat siapa yang memegang HP.", person), wrong(words[1]!, "Di HP Ibu sekarang sudah ada cookie-nya.", person)]),
  hello(0, "HP Dini mati kehabisan baterai, lalu dinyalakan. Dini membuka Klub Moci di Jelajah.", ["Browser", "Jelajah, HP Dini"], "Semoga masih ingat.", "Cookie-nya ada di penyimpanan, jadi bertahan waktu HP mati.", [wrong(words[1]!, "Cookie tidak hilang waktu HP mati, seperti foto yang tersimpan.", power), wrong(words[2]!, "Nama Ibu ada di HP Ibu, bukan di HP Dini.", person)]),
];
const helloRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang diingat bukan orangnya, tapi satu browser di satu perangkat.", display: now.after, says: "Catatannya yang ingat.", complete: true });

/* 2. Taking the note away, and what stays on the site. */

const both = (note: string, site: string, look: number[] = []) => sheet([["Di browser", note], ["Di situs", site]], look, ["Klub Moci"]);
const wiping = (): Experiment => ({
  ask: "Kemarin Dini juga mengirim foto Moci ke situs itu. Fotonya disimpan di situs.", more: "Di browser Dini ada cookie berisi namanya.", task: "Hapus cookie Klub Moci dari browser.",
  display: both("nama: Dini", "foto Moci"), says: "Kalau dihapus, gimana?",
  moves: [{ label: "Hapus cookie-nya", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Sapaannya kembali jadi Halo, siapa? Fotonya masih ada di situs.", more: "Yang terhapus cuma catatan di browser.", task: "Isi nama Dini sekali lagi.",
    display: both("tidak ada", "foto Moci", [0]), says: "Lupa sama aku.",
    moves: [{ label: "Isi lagi namanya", next: () => ({
      feedback: "seen", ask: "Klub Moci menaruh cookie baru. Sapaannya kembali seperti semula.", more: "Menghapus cookie biasanya tidak merusak apa pun. Kamu cuma ditanya lagi.",
      display: both("nama: Dini", "foto Moci", [0]), says: "Kenal lagi!", moves: [{ label: "Bedakan tempatnya", next: () => quiz(places, "Tanya: ini ditaruh di browser, atau dikirim ke situs? Yang dihapus di satu tempat tidak menghapus yang di tempat lain.", placeRight) }],
    }) }],
  }) }],
});
const fates = ["Hilang", "Tetap ada", "Pindah ke HP lain"];
function place(at: 0 | 1, ask: string, task: string, now: [string, string], then: [string, string], says: string, found: string, no: Round["choices"], labels = fates): Round {
  const others = [...no];
  return { ask, task, says, found, before: both(...now), after: both(...then, [task.includes("cookie") ? 0 : 1]), choices: labels.map((label) => label === fates[at] ? right(label) : others.shift()!) };
}
const places = [
  place(1, "Raka menghapus semua cookie di browser-nya. Dulu ia pernah menulis komentar di Klub Moci.", "Bagaimana komentarnya?", ["nama: Raka", "komentar Raka"], ["tidak ada", "komentar Raka"], "Komentarnya lucu, lho.", "Komentarnya disimpan di situs, jadi tetap ada.", [wrong(fates[0]!, "Komentar itu sudah dikirim ke situs. Cookie cuma catatan di browser.", gone), wrong(fates[2]!, "Tidak ada yang berpindah.", gone)]),
  place(0, "Raka mencopot aplikasi browser-nya, beserta semua isinya, lalu memasangnya lagi.", "Bagaimana cookie berisi namanya?", ["nama: Raka", "komentar Raka"], ["tidak ada", "komentar Raka"], "Pasang ulang, nih.", "Cookie-nya ada di dalam browser itu, jadi ikut hilang.", [wrong(fates[1]!, "Cookie tersimpan bersama browser-nya, dan browser itu sudah dicopot.", power), wrong(fates[2]!, "Cookie tidak pindah sendiri ke HP lain.", person)], [fates[1]!, fates[2]!, fates[0]!]),
  place(1, "Dini menghapus foto Moci dari situs, tapi tidak menyentuh browser-nya.", "Bagaimana cookie berisi nama Dini?", ["nama: Dini", "foto Moci"], ["nama: Dini", "tidak ada"], "Fotonya blur, sih.", "Cookie-nya di browser, jadi tetap ada.", [wrong(fates[0]!, "Yang dihapus foto di situs, bukan catatan di browser.", gone), wrong(fates[2]!, "Tidak ada yang berpindah.", gone)], [fates[1]!, fates[0]!, fates[2]!]),
];
const placeRight = (now: Round): Experiment => ({ ask: now.found, more: "Dua tempat: catatan kecil di browser, dan kirimanmu di situs.", display: now.after, says: "Beda tempat.", complete: true });

/* 3. A site only gets to see what it wrote itself. */

const THREE: [string, string][] = [["klub-moci.contoh", "nama: Dini"], ["bus-desa.contoh", "halte: Pasar"], ["kue-bibi.contoh", "isi: 2 kotak"]];
const visiting = (): Experiment => ({
  ask: "Dini membuka situs jadwal bus dan situs kue Bibi juga. Masing-masing menaruh cookie-nya sendiri.", more: "Sekarang browser Dini menyimpan tiga cookie.", task: "Buka situs jadwal bus lagi.",
  display: jar(THREE, "Cookie di Jelajah"), says: "Jadi banyak catatan.",
  moves: [{ label: "Buka jadwal bus", next: () => ({
    feedback: "seen", ask: "Browser cuma menunjukkan cookie milik bus-desa.contoh. Halte Pasar langsung terpilih.", more: "Situs bus tidak tahu nama Dini, dan tidak tahu ada kue di keranjang.",
    display: jar(THREE, "Ditunjukkan ke situs bus", [1]), says: "Yang lain tidak.", moves: [{ label: "Jadi browser", next: () => quiz(shows, "Cocokkan nama situs yang dibuka dengan nama di kolom kiri, huruf demi huruf.", showRight) }],
  }) }],
});
const notes = ["nama: Dini", "isi: 2 kotak", "Tidak ada"];
function show(at: 0 | 1 | 2, site: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: `Sekarang kamu yang jadi browser. Dini membuka ${site}.`, task: "Cookie mana yang kamu tunjukkan?", says, found, before: jar(THREE, "Cookie di Jelajah"), after: jar(THREE, "Yang ditunjukkan", at === 2 ? [] : [at === 0 ? 0 : 2]), choices: notes.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const shows = [
  show(1, "kue-bibi.contoh", "Tambah satu kotak?", "Yang ditunjukkan isi keranjangnya, milik kue-bibi.contoh.", [wrong(notes[0]!, "Itu milik klub-moci.contoh. Situs kue tidak boleh melihatnya.", every), wrong(notes[2]!, "kue-bibi.contoh punya cookie di baris ketiga.", every)]),
  show(2, "klub-mocii.contoh", "Ada yang aneh.", "Situs ini belum pernah menaruh cookie. Namanya memakai dua huruf i.", [wrong(notes[0]!, "Itu milik klub-moci.contoh, dengan satu huruf i.", near), wrong(notes[1]!, "Itu milik kue-bibi.contoh.", every)]),
  show(0, "klub-moci.contoh", "Yang ini kenal.", "Yang ditunjukkan nama Dini, milik klub-moci.contoh.", [wrong(notes[1]!, "Itu milik kue-bibi.contoh.", every), wrong(notes[2]!, "klub-moci.contoh punya cookie di baris pertama.", every)]),
];
const showRight = (now: Round): Experiment => ({ ask: now.found, more: "Satu halaman kadang memuat bagian dari situs lain, misalnya iklan. Bagian itu punya cookie-nya sendiri.", display: now.after, says: "Nggak boleh ngintip.", complete: true });

/* 4. A new case: a basket that is empty, and how much to wipe. */

const cart = (device: string, browser: string, note: string, look: number[] = []) => sheet([["Perangkat", device], ["Browser", browser], ["Cookie toko", note]], look, ["Yang dipakai sekarang"]);
const store = (): Experiment => ({
  ask: "Kasus baru. Kakak memilih tiga buku di situs toko, tanpa masuk akun. Pilihannya dicatat di cookie.", more: "Waktu itu Kakak memakai Jelajah di laptop.", task: "Periksa kenapa sekarang kosong.",
  display: cart("Laptop", "Jelajah", "isi: 3 buku"), says: "Bukunya ke mana, Kak?",
  moves: [{ label: "Periksa keranjangnya", next: () => quiz(carts, "Bandingkan dengan yang dulu: laptop, Jelajah, isi 3 buku. Baris pertama yang berbeda itulah sebabnya.", cartRight) }],
});
const causes = ["Perangkatnya beda", "Browser-nya beda", "Cookie-nya dihapus"];
function lost(at: 0 | 1 | 2, now: [string, string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: "Keranjangnya kosong. Dulu: laptop, Jelajah, isi 3 buku.", task: "Apa sebabnya?", says, found, before: cart(...now), after: cart(...now, [at]), choices: causes.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const carts = [
  lost(1, ["Laptop", "Selancar", "belum pernah ada"], "Laptopnya sama.", "Kakak membukanya di Selancar. Cookie-nya ada di Jelajah.", [wrong(causes[0]!, "Laptopnya masih yang dulu.", shared), wrong(causes[2]!, "Tidak ada yang dihapus. Di Selancar memang belum pernah ada.", gone)]),
  lost(2, ["Laptop", "Jelajah", "dihapus kemarin"], "Semuanya sama, kok.", "Laptop dan browser-nya sama, tapi cookie-nya sudah dihapus.", [wrong(causes[0]!, "Laptopnya masih yang dulu.", person), wrong(causes[1]!, "Browser-nya masih Jelajah.", shared)]),
  lost(0, ["HP Kakak", "Jelajah", "belum pernah ada"], "Jelajah juga.", "Ini Jelajah di HP. Cookie-nya ada di Jelajah di laptop.", [wrong(causes[1]!, "Aplikasinya sama-sama Jelajah. Yang beda perangkatnya.", shared), wrong(causes[2]!, "Tidak ada yang dihapus. Di HP memang belum pernah ada.", gone)]),
];
const cartRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau Kakak masuk akun, toko bisa menyimpan keranjangnya di situs.", task: "Sekarang pilih apa yang dihapus.", display: now.after, says: "Bukunya aman di sana.",
  moves: [{ label: "Pilih yang dihapus", next: () => quiz(wipes, "Satu situs saja, semua situs, atau akunnya juga? Pilih yang paling kecil tapi sudah cukup.", wipeRight) }] });
const does = ["Cookie toko itu saja", "Semua cookie", "Akun di situs toko"];
function wipe(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (told: boolean) => sheet([["Cookie toko", told && at < 2 ? "dihapus" : "ada"], ["Cookie situs lain", told && at === 1 ? "dihapus" : "ada"], ["Akun di toko", told && at === 2 ? "dihapus" : "ada"]], told ? at === 1 ? [0, 1] : Array.of(at) : [], ["Laptop dan situs toko"]);
  return { ask, task: "Apa yang cukup dihapus?", says, found, before: table(false), after: table(true), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const wipes = [
  wipe(1, "Laptop Kakak mau dipakai orang lain seterusnya. Semua situs sebaiknya lupa Kakak di laptop itu.", "Pindah tangan, ya.", "Semua cookie di browser itu dihapus. Akun Kakak tidak ikut terhapus.", [wrong(does[0]!, "Situs lain masih menyimpan cookie-nya di laptop itu.", broad), wrong(does[2]!, "Akunnya masih mau dipakai Kakak di tempat lain.", gone)]),
  wipe(0, "Situs toko itu salah menampilkan kota Kakak. Situs lain baik-baik saja.", "Cuma satu situs.", "Cookie toko itu dihapus, lalu Kakak mengisi kotanya lagi.", [wrong(does[1]!, "Situs lain ikut lupa, padahal tidak bermasalah.", broad), wrong(does[2]!, "Akunnya tidak salah. Yang keliru catatan di browser.", gone)]),
  wipe(2, "Kakak tidak mau punya akun di toko itu lagi, di perangkat mana pun.", "Selamat tinggal, toko.", "Akunnya dihapus lewat situs toko. Menghapus cookie saja tidak menghapusnya.", [wrong(does[0]!, "Tokonya lupa di laptop ini, tapi akunnya masih ada di situs.", gone), wrong(does[1]!, "Semua situs lupa di laptop ini, tapi akunnya masih ada di situs.", gone)]),
];
const wipeRight = (now: Round): Experiment => ({ ask: now.found, more: "Hapus seperlunya. Catatan di browser dan akun di situs itu dua hal.", display: now.after, says: "Pas seperlunya.", complete: true });

export const IngatCoba = trials("coba", 1, inside, wiping, visiting, store);
