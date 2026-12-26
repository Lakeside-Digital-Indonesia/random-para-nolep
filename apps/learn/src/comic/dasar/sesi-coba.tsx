import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";

const every = ["Kata sandi dikirim tiap membuka halaman.", "Sesudah masuk, yang ditunjukkan tanda masuknya. Kata sandinya tidak dikirim terus."] as const;
const none = ["Membaca yang sudah tampil juga mengirim sesuatu.", "Tanda masuk baru ditunjukkan kalau ada halaman yang diminta."] as const;
const lost = ["Diminta masuk lagi berarti akunnya hilang.", "Yang habis atau dihapus cuma tandanya. Akunnya tetap ada."] as const;
const local = ["Keluar akun cuma mengubah tampilan.", "Keluar akun membuat tandanya tidak berlaku lagi di server."] as const;
const same = ["Semua penolakan sebabnya sama.", "Tanda diperiksa dulu, baru halamannya. Tiap langkah punya penolakan sendiri."] as const;
const shut = ["Menutup browser sama dengan keluar akun.", "Menutup browser belum tentu menghapus tandanya. Tekan keluar supaya pasti."] as const;
const all = ["Keluar di satu perangkat berarti keluar di semuanya.", "Tiap perangkat punya tanda sendiri."] as const;
const over = ["Tiap kali selesai harus keluar, di perangkat mana pun.", "Di perangkat sendiri yang terkunci, tetap masuk itu wajar. Di perangkat pinjaman, keluar."] as const;

/* 1. The password goes once. After that something else speaks for it. */

const trip = (sends: string, gives: string, legend: string, look: number[] = []) => sheet([["Dari browser", sends], ["Dari server", gives]], look, Array.of(legend));
const entering = (): Experiment => ({
  ask: "[Browser] Dini mengirim kata sandi ke server Klub Moci waktu ia masuk.", more: "Server mencocokkannya dulu.", task: "Lihat apa yang diberikan server.",
  display: trip("kata sandi", "?", "Waktu masuk"), says: "Kemarin begitu.",
  moves: [{ label: "Lihat pemberiannya", next: () => ({
    feedback: "seen", ask: "Server memberi tanda masuk, seperti gelang di taman bermain.", more: "Browser menyimpannya sebagai [cookie]. Isinya deretan huruf acak, bukan kata sandi Dini.", task: "Buka halaman foto.",
    display: trip("kata sandi", "tanda masuk", "Waktu masuk", [1]), says: "Dapat gelang!",
    moves: [{ label: "Buka halaman foto", next: () => ({
      feedback: "seen", ask: "Kali ini browser cuma menunjukkan tanda masuknya. Kata sandinya tidak ikut dikirim.", more: "Begitu juga untuk halaman-halaman berikutnya.",
      display: trip("tanda masuk", "halaman foto", "Sesudah masuk", [0]), says: "Tinggal tunjukkan gelang.", moves: [{ label: "Tebak kirimannya", next: () => quiz(sends, "Tanya: ada halaman yang diminta? Kalau ada, apakah perangkat ini sudah punya tanda masuk?", sendRight) }],
    }) }],
  }) }],
});
const things = ["Kata sandi", "Tanda masuk", "Tidak ada"];
function send(at: 0 | 1 | 2, ask: string, has: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (sent: string, look: number[] = []) => sheet([["Tanda di sini", has], ["Yang dikirim", sent]], look, ["Browser yang dipakai"]);
  return { ask, task: "Apa yang dikirim browser sebagai bukti?", says, found, before: table("?"), after: table(["kata sandi", "tanda masuk", "tidak ada"][at]!, [1]), choices: things.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const sends = [
  send(1, "Raka sudah masuk pagi ini. Sekarang ia membuka halaman jadwal klub.", "ada", "Mau lihat jadwal.", "Browser Raka menunjukkan tanda masuknya.", [wrong(things[0]!, "Kata sandinya sudah dicocokkan pagi tadi. Sekarang cukup tandanya.", every), wrong(things[2]!, "Halamannya khusus anggota, jadi server perlu bukti.", none)]),
  send(0, "Raka meminjam laptop Kakak, dan masuk ke Klub Moci di situ untuk pertama kali.", "belum ada", "Laptopnya lain.", "Di laptop itu belum ada tanda, jadi kata sandinya dikirim sekali.", [wrong(things[1]!, "Tandanya ada di HP Raka, bukan di laptop Kakak.", all), wrong(things[2]!, "Tanpa bukti, server tidak tahu itu Raka.", none)]),
  send(2, "Halaman jadwal sudah tampil di layar Raka. Ia cuma membacanya lagi pelan-pelan.", "ada", "Hari apa, ya?", "Tidak ada halaman yang diminta, jadi tidak ada yang dikirim.", [wrong(things[0]!, "Tidak ada yang diminta, apalagi kata sandi.", every), wrong(things[1]!, "Tanda ditunjukkan kalau ada halaman yang diminta.", none)]),
];
const sendRight = (now: Round): Experiment => ({ ask: now.found, more: "Makin jarang kata sandi dikirim, makin sedikit kesempatannya bocor.", display: now.after, says: "Sandinya istirahat.", complete: true });

/* 2. Why it asks again: the mark runs out, or it is given back. */

const mark = (tag: string, book: string, account: string, look: number[] = []) => sheet([["Tanda di HP Dini", tag], ["Di server", book], ["Akun Dini", account]], look, ["Klub Moci"]);
const ending = (): Experiment => ({
  ask: "Kembali ke hari ini. HP Dini masih menyimpan tanda dari kemarin, dan menunjukkannya.", task: "Lihat keputusan server.",
  display: mark("dari kemarin", "?", "?"), says: "Gelangku masih ada.",
  moves: [{ label: "Lihat keputusannya", next: () => ({
    feedback: "seen", ask: "Server menolak: tanda itu cuma berlaku satu hari. Akun Dini baik-baik saja.", more: "Jangka waktu sejak masuk sampai tandanya tidak berlaku disebut [sesi].", task: "Masuk lagi dengan kata sandi.",
    display: mark("dari kemarin", "sudah habis", "ada", [1]), says: "Gelangnya basi!",
    moves: [{ label: "Masuk lagi", next: () => ({
      feedback: "seen", ask: "Server memberi tanda baru, dan sesi yang baru dimulai.", more: "Lamanya beda-beda. Situs bank bisa beberapa menit, situs lain berminggu-minggu.",
      display: mark("baru", "berlaku", "ada", [0, 1]), says: "Gelang baru.", moves: [{ label: "Cari sebab lain", next: () => quiz(ends, "Cari apa yang terjadi pada tandanya: habis waktunya, dihapus dari browser, atau dibatalkan karena keluar akun.", endRight) }],
    }) }],
  }) }],
});
const end = (ask: string, task: string, says: string, now: [string, string, string], then: [string, string, string], look: number[], found: string, choices: Choice[]): Round => ({ ask, task, says, found, choices, before: mark(...now), after: mark(...then, look) });
const ends = [
  end("Dini menekan keluar akun. Lalu ia membuka halaman foto di HP yang sama.", "Apa yang terjadi?", "Coba, ah.", ["ada", "berlaku", "ada"], ["dihapus", "dibatalkan", "ada"], [0, 1], "Tandanya dibatalkan di server, jadi Dini diminta masuk lagi.",
    [wrong("Fotonya langsung terbuka", "Tandanya sudah dibatalkan waktu Dini keluar.", local), right("Diminta masuk lagi"), wrong("Akunnya ikut terhapus", "Keluar akun tidak menghapus akunnya.", lost)]),
  end("Dini menghapus semua cookie, tanpa menekan keluar. Situsnya meminta masuk lagi.", "Apa yang hilang?", "Bersih-bersih.", ["ada", "berlaku", "ada"], ["dihapus", "berlaku", "ada"], [0], "Yang hilang tanda di browser Dini. Akunnya masih ada.",
    [wrong("Akun Dini", "Akunnya ada di server, bukan di cookie.", lost), wrong("Kata sandi Dini", "Kata sandinya tidak berubah. Dini bisa memakainya untuk masuk.", lost), right("Tanda di browser-nya")]),
  end("Dini tidak menghapus apa pun dan tidak menekan keluar. Sebulan kemudian ia diminta masuk lagi.", "Kenapa?", "Lama nggak main.", ["ada", "?", "ada"], ["ada", "sudah habis", "ada"], [1], "Tandanya sudah habis waktunya.",
    [right("Tandanya habis waktunya"), wrong("Akunnya sudah dihapus", "Sebulan tidak dibuka bukan berarti akunnya dihapus.", lost), wrong("HP-nya menghapus sandi", "Kata sandinya memang tidak disimpan di tanda itu.", every)]),
];
const endRight = (now: Round): Experiment => ({ ask: now.found, more: "Diminta masuk lagi itu biasa. Pastikan saja alamat situsnya benar sebelum mengetik kata sandi.", display: now.after, says: "Bukan hilang, ternyata.", complete: true });

/* 3. The learner is the server, and looks things up in order. */

const desk = (tag: string, book: string, page: string, look: number[] = []) => sheet([["Tanda tamu", tag], ["Catatan server", book], ["Halaman", page]], look, ["Meja server"]);
const leaving = (): Experiment => ({
  ask: "Server mencatat tiap tanda yang ia berikan. Tanda Raka bernomor 27, dan masih berlaku.", task: "Raka menekan keluar akun, jadi coret tandanya.",
  display: desk("27", "27 berlaku", "/foto"), says: "Aku jadi server?",
  moves: [{ label: "Coret nomor 27", next: () => ({
    feedback: "seen", ask: "Mulai sekarang nomor 27 ditolak, dari perangkat mana pun ia ditunjukkan.", more: "Itu sebabnya menekan keluar lebih pasti daripada menutup halamannya.",
    display: desk("27", "27 dicoret", "/foto", [1]), says: "Sudah kucoret.", moves: [{ label: "Layani yang lain", next: () => quiz(guests, "Periksa berurutan. Tandanya ada dan berlaku? Kalau ya, baru cari halamannya.", guestRight) }],
  }) }],
});
const replies = ["Kirim halamannya", "Minta masuk lagi", "Bilang tidak ada, 404"];
function guest(at: 0 | 1 | 2, rows: [string, string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: "Kamu jadi server Klub Moci. Halamannya cuma /foto dan /jadwal, khusus anggota.", task: "Apa yang kamu lakukan?", says, found, before: desk(...rows), after: desk(...rows, at === 1 ? [1] : [2]), choices: replies.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const guests = [
  guest(1, ["31", "31 sudah habis", "/foto"], "Tiga puluh satu.", "Tandanya sudah habis, jadi tamunya diminta masuk lagi.", [wrong(replies[0]!, "Nomor 31 sudah habis tadi pagi.", local), wrong(replies[2]!, "/foto ada. Yang tidak berlaku tandanya.", same)]),
  guest(0, ["42", "42 berlaku", "/jadwal"], "Empat puluh dua.", "Tandanya berlaku dan halamannya ada.", [wrong(replies[1]!, "Nomor 42 masih berlaku.", lost), wrong(replies[2]!, "/jadwal ada di daftar.", same)]),
  guest(2, ["58", "58 berlaku", "/jadwall"], "Lima puluh delapan.", "Tandanya berlaku, tapi halaman /jadwall tidak ada.", [wrong(replies[0]!, "Yang diminta /jadwall, dengan dua huruf l.", same), wrong(replies[1]!, "Nomor 58 masih berlaku. Yang keliru halamannya.", same)]),
];
const guestRight = (now: Round): Experiment => ({ ask: now.found, more: "Server tidak melihat orangnya. Yang ia periksa cuma tandanya.", display: now.after, says: "Berikutnya!", complete: true });

/* 4. A new case: a phone that is not Dini's. */

const who = (rows: [string, string][], legend: string, look: number[] = []) => sheet(rows, look, Array.of(legend));
const borrowed = (): Experiment => ({
  ask: "Kasus baru. HP Dini tertinggal. Ia meminjam HP Tante untuk membuka email-nya.", more: "Sekarang HP Tante juga menyimpan tanda masuk milik Dini.", task: "Pikirkan langkah sesudah selesai.",
  display: who([["HP Dini", "masuk"], ["HP Tante", "masuk"]], "Akun Dini di mana saja", [1]), says: "Makasih, Tante.",
  moves: [{ label: "Pilih yang dilakukan", next: () => quiz(duties, "Perangkat pinjaman masih di tangan? Keluar di situ. Sudah dikembalikan? Keluar dari jauh. Milik sendiri dan terkunci? Tidak perlu apa-apa.", dutyRight) }],
});
const does = ["Tekan keluar di HP itu", "Keluar dari semua perangkat", "Biarkan tetap masuk"];
function duty(at: 0 | 1 | 2, ask: string, rows: [string, string][], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Apa yang paling pas?", says, found, before: who(rows, "Akun Dini"), after: who(rows.map(([name, state]) => [name, at === 1 || (at === 0 && name === "HP Tante") ? "keluar" : state]), "Akun Dini", at === 1 ? rows.map((_, i) => i) : at === 0 ? [1] : [0]), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const TWO: [string, string][] = [["HP Dini", "masuk"], ["HP Tante", "masuk"]];
const duties = [
  duty(0, "Dini selesai membaca email-nya. HP Tante masih di tangannya.", TWO, "Sudah selesai.", "Tanda di HP Tante dibatalkan. HP Dini tetap masuk.", [wrong(does[1]!, "Bisa, tapi HP Dini ikut keluar, padahal tidak perlu.", all), wrong(does[2]!, "Email Dini tetap terbuka di HP Tante.", shut)]),
  duty(2, "Dini sudah di rumah, memakai HP-nya sendiri yang terkunci sandi. Di HP Tante ia sudah keluar.", [["HP Dini", "masuk"], ["HP Tante", "keluar"]], "Di HP sendiri.", "HP itu milik Dini dan terkunci, jadi wajar tetap masuk.", [wrong(does[0]!, "Tidak perlu. Dini cuma jadi harus mengetik sandi terus.", over), wrong(does[1]!, "Tidak ada perangkat lain yang masih masuk.", over)]),
  duty(1, "Dini sudah pulang, lalu ingat ia lupa keluar di HP Tante. Tante sudah pergi jauh.", TWO, "Aduh, lupa!", "Semua tanda dibatalkan dari jauh. Dini masuk lagi di HP-nya sendiri.", [wrong(does[0]!, "HP Tante sudah tidak ada di tangan Dini.", all), wrong(does[2]!, "Email Dini tetap terbuka di HP Tante.", shut)]),
];
const dutyRight = (now: Round): Experiment => ({ ask: now.found, more: "Keluar dari semua perangkat biasanya ada di pengaturan akun.", task: "Tebak akibat tiap tindakan.", display: now.after, says: "Beres!",
  moves: [{ label: "Tebak akibatnya", next: () => quiz(effects, "Tiap perangkat punya tanda sendiri. Lihat tanda mana yang dibatalkan.", effectRight) }] });
const asked = ["Cuma HP Raka", "Semua perangkat", "Tidak ada"];
function effect(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], names = ["HP Dini", "Laptop Ibu", "HP Raka"], table = (told: boolean) => who(names.map(name => [name, told && (at === 1 || (at === 0 && name === "HP Raka")) ? "harus masuk lagi" : "masuk"]), "Akun Dini", told ? at === 1 ? [0, 1, 2] : at === 0 ? [2] : [] : []);
  return { ask: `Akun Dini terbuka di tiga perangkat. ${ask}`, task: "Perangkat mana yang diminta masuk lagi?", says, found, before: table(false), after: table(true), choices: asked.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const effects = [
  effect(2, "Di HP Raka, browser-nya ditutup tanpa menekan keluar.", "Kan sudah kututup?", "Biasanya tidak ada. Tandanya masih tersimpan di HP Raka.", [wrong(asked[0]!, "Menutup browser belum tentu menghapus tandanya.", shut), wrong(asked[1]!, "Tidak ada tanda yang dibatalkan.", shut)]),
  effect(0, "Di HP Raka, Dini menekan keluar akun.", "Yang ini kutekan.", "Cuma tanda di HP Raka yang dibatalkan.", [wrong(asked[1]!, "Tanda di HP Dini dan laptop Ibu tidak dibatalkan.", all), wrong(asked[2]!, "Menekan keluar membatalkan tanda di HP Raka.", local)]),
  effect(1, "Dini memilih keluar dari semua perangkat.", "Semuanya!", "Ketiga tandanya dibatalkan, termasuk yang di HP Dini.", [wrong(asked[0]!, "Yang dipilih semua perangkat, bukan satu.", all), wrong(asked[2]!, "Semua tandanya baru saja dibatalkan.", local)]),
];
const effectRight = (now: Round): Experiment => ({ ask: now.found, more: "Selesai di perangkat pinjaman, tekan keluar. Itu saja sudah cukup.", display: now.after, says: "Kebiasaan bagus.", complete: true });

export const SesiCoba = trials("coba", 1, entering, ending, leaving, borrowed);
