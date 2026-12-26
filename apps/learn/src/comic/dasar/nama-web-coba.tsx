import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { FIRST, SECOND, SITE } from "./nama-web-kejadian";

const exact = ["Nama yang mirip menuju situs yang sama.", "DNS mencocokkan nama persis, sampai huruf terakhir."] as const;
const instant = ["Perubahan di DNS langsung terlihat di semua HP.", "HP menyimpan IP-nya sementara, jadi sebagian masih memakai yang lama."] as const;
const visitor = ["Pengunjung harus tahu kalau situs pindah server.", "Namanya tetap. Yang diganti cuma IP di DNS."] as const;
const same = ["Situs yang tidak terbuka selalu berarti server-nya mati.", "Namanya tidak ada, server mati dan jaringan putus punya bukti yang berbeda."] as const;
const other = ["Kalau satu situs gagal, internetnya mati.", "Coba situs lain. Kalau lancar, jaringannya tersambung."] as const;
const patience = ["Salinan lama harus dibetulkan pemilik situsnya di tiap HP.", "Salinannya habis sendiri sesudah waktunya, lalu HP mencari lagi ke DNS."] as const;

const trip = (dns: string, server: string, screen: string, look: number[] = [], legend = "Yang dilakukan HP Dini") => sheet([["DNS memberi", dns], ["Ke server", server], ["Di layar", screen]], look, Array.of(legend));

/* 1. Who fills in the number. */

const lookup = (): Experiment => ({
  ask: `Nama seperti ${SITE} disebut [domain].`, more: "Paket perlu [IP], dan layanan yang mencarikannya dari nama disebut [DNS].", task: "Tanyakan ke DNS.",
  display: trip("?", "?", "kosong"), says: "Jadi ada yang mencarikan.",
  moves: [{ label: "Tanya DNS", next: () => ({
    feedback: "seen", ask: `DNS memberi ${FIRST}. Cuma itu, tanpa halamannya.`, more: "Sekarang bagian Ke di paket bisa diisi.", task: "Minta halamannya ke IP itu.",
    display: trip(FIRST, "?", "kosong", [0]), says: "Cuma angka.",
    moves: [{ label: "Minta halamannya", next: () => ({
      feedback: "seen", mood: "Senang", ask: "[Server] di IP itu mengirim halamannya. Klub Moci terbuka.", more: "Dua langkah: tanya IP ke DNS, lalu minta halaman ke server.",
      display: trip(FIRST, "minta halaman", "Klub Moci", [1, 2]), says: "Cepat sekali.", moves: [{ label: "Jadi DNS", next: () => quiz(books, "Cocokkan nama dari huruf pertama sampai terakhir, lalu baca IP di sebelahnya.", bookRight) }],
    }) }],
  }) }],
});
const BOOK: [string, string][] = [["kue-bibi.contoh", "192.0.2.40"], ["kue-budi.contoh", "192.0.2.14"], ["bus-desa.contoh", "192.0.2.4"]];
function book(at: 0 | 1 | 2, says: string, no: Round["choices"]): Round {
  const others = [...no], [name, ip] = BOOK.at(at)!;
  return { ask: `Sekarang kamu yang jadi DNS. Sebuah HP mencari: ${name}?`, task: "IP mana yang kamu berikan?", says, found: `${name} ada di ${ip}.`, before: sheet(BOOK, [], ["Catatan DNS"]), after: sheet(BOOK, Array.of(at), ["Catatan DNS"]), choices: BOOK.map(([, one], i) => i === at ? right(one) : others.shift()!) };
}
const books = [
  book(1, "Bibi atau Budi?", [wrong("192.0.2.40", "Itu kue-bibi. Yang ditanyakan kue-budi.", exact), wrong("192.0.2.4", "Itu bus-desa.", exact)]),
  book(2, "Mau naik bus.", [wrong("192.0.2.40", "Itu kue-bibi. Angkanya mirip, tapi beda IP.", exact), wrong("192.0.2.14", "Itu kue-budi.", exact)]),
  book(0, "Lapar, nih.", [wrong("192.0.2.14", "Itu kue-budi. Yang ditanyakan kue-bibi.", exact), wrong("192.0.2.4", "Itu bus-desa.", exact)]),
];
const bookRight = (now: Round): Experiment => ({ ask: now.found, more: "DNS sungguhan terdiri dari banyak komputer yang berbagi catatan, bukan satu buku.", display: now.after, says: "Aku jadi DNS!", complete: true });

/* 2. A site that moves, and phones that remember. */

const moved = (dini: string, raka: string, look: number[] = []) => sheet([["Catatan DNS", SECOND], ["HP Dini", dini], ["HP Raka", raka]], look, ["IP yang dipakai"]);
const moving = (): Experiment => ({
  ask: `Klub Moci pindah ke server baru. Pemiliknya mengganti catatan DNS jadi ${SECOND}.`, more: "Namanya tidak berubah. Server lama belum dimatikan.", task: "Buka situsnya di dua HP.",
  display: sheet([["Dulu", FIRST], ["Sekarang", SECOND]], [1], ["Catatan DNS Klub Moci"]), says: "Pindah rumah, ya?",
  moves: [{ label: "Buka di dua HP", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "HP Raka sampai di server baru. HP Dini masih ke yang lama.", more: "HP Dini menyimpan IP dari kemarin. Raka baru pertama kali membukanya.", task: "Tunggu sampai simpanannya habis.",
    display: moved(FIRST, SECOND, [1]), says: "Kok punyaku beda?",
    moves: [{ label: "Tunggu simpanannya", next: () => ({
      feedback: "seen", mood: "Senang", ask: "HP Dini mencari lagi ke DNS, dan mendapat IP yang baru.", more: "Simpanan itu ada batas waktunya, biasanya beberapa menit sampai beberapa hari.",
      display: moved(SECOND, SECOND, [1]), says: "Sekarang sama.", moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "HP memakai simpanannya dulu kalau masih berlaku. Kalau tidak ada atau sudah habis, baru mencari ke DNS.", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Catatan DNS diganti jam 9. Jam 10 sebagian orang masih melihat situs yang lama.", task: "Kenapa?", says: "Sudah sejam, lho.", before: moved(FIRST, SECOND), after: moved(FIRST, SECOND, [1]), found: "HP mereka masih memakai IP yang disimpan sebelum jam 9.",
    choices: [wrong("DNS memberi dua IP", "Catatannya cuma satu, dan sudah yang baru.", instant), wrong("Situsnya belum pindah", "HP Raka sudah sampai di server baru.", instant), right("HP-nya menyimpan IP lama")] },
  { ask: "Situsnya sudah pindah server. Dini mau membukanya besok.", task: "Apa yang harus Dini ketik?", says: "Alamat baru?", before: sheet([["Nama", SITE], ["IP lama", FIRST], ["IP baru", SECOND]], [], ["Klub Moci"]), after: sheet([["Nama", SITE], ["IP lama", FIRST], ["IP baru", SECOND]], [0], ["Klub Moci"]), found: `Tetap ${SITE}.`,
    choices: [right("Nama yang sama"), wrong("IP yang baru", "Itu tugas DNS. Dini cukup mengetik namanya.", visitor), wrong("Nama yang baru", "Pindah server tidak mengganti nama.", visitor)] },
  { ask: "Pemilik situs mau pindah lagi, tanpa pengunjung yang gagal membuka.", task: "Apa yang sebaiknya dilakukan dengan server lama?", says: "Langsung dibuang?", before: moved(FIRST, SECOND), after: moved(FIRST, SECOND, [1]), found: "Dibiarkan nyala dulu, sampai simpanan di HP orang habis.",
    choices: [wrong("Langsung dimatikan", "HP yang masih menyimpan IP lama jadi gagal membuka.", instant), right("Dibiarkan nyala dulu"), wrong("Diberi nama baru", "Tidak perlu. Yang penting IP lamanya masih melayani.", visitor)] },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Karena ada nama, server bisa pindah tanpa pengunjung mengubah apa pun.", display: now.after, says: "Enak pakai nama.", complete: true });

/* 3. Three ways of not opening. */

const failing = (): Experiment => ({
  ask: "Dini mengetik klub-moco.contoh, salah satu huruf.", task: "Lihat apa yang diberikan DNS.",
  display: trip("?", "?", "kosong"), says: "Moci, bukan moco.",
  moves: [{ label: "Tanya klub-moco", next: () => ({
    feedback: "seen", ask: "DNS memberi tahu: nama itu tidak ada. Tidak ada IP, jadi tidak ada server yang bisa dihubungi.", task: "Betulkan namanya, tapi matikan server-nya.",
    display: trip("nama tidak ada", "tidak bisa", "gagal", [0]), says: "Berhenti di langkah pertama.",
    moves: [{ label: "Matikan server-nya", next: () => ({
      feedback: "seen", ask: "Kali ini DNS memberi IP, tapi server-nya diam.", more: "Di layar sama-sama gagal. Yang berbeda, di langkah mana berhentinya.",
      display: trip(FIRST, "tidak dibalas", "gagal", [1]), says: "Berhenti di langkah kedua.", moves: [{ label: "Bedakan gangguannya", next: () => quiz(faults, "Ada IP tapi server diam? Server mati. Nama tidak ada? Salah nama. Semua situs gagal? Jaringannya.", faultRight) }],
    }) }],
  }) }],
});
const kinds = ["Namanya tidak ada", "Server-nya mati", "Jaringannya putus"];
function fault(at: 0 | 1 | 2, rows: [string, string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (look: number[] = []) => sheet([["DNS", rows[0]], ["Server situs itu", rows[1]], ["Situs lain", rows[2]]], look, ["Hasil percobaan Raka"]);
  return { ask: "Raka gagal membuka sebuah situs. Ia mencoba beberapa hal.", task: "Apa gangguannya?", says, found, before: table(), after: table(at === 0 ? [0] : at === 1 ? [0, 1] : [0, 2]), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const faults = [
  fault(2, ["tidak terhubung", "tidak dicoba", "gagal semua"], "Semua gagal.", "Jaringan Raka putus, jadi DNS pun tidak terhubung.", [wrong(kinds.at(0)!, "DNS tidak bilang namanya tidak ada. Raka tidak bisa menghubunginya.", same), wrong(kinds.at(1)!, "Situs lain juga gagal, jadi bukan satu server.", same)]),
  fault(1, ["memberi IP", "tidak dibalas", "lancar"], "Yang lain lancar.", "IP-nya ada, tapi server-nya tidak membalas.", [wrong(kinds.at(0)!, "DNS memberi IP, berarti namanya ada.", same), wrong(kinds.at(2)!, "Situs lain lancar, jadi jaringannya tersambung.", other)]),
  fault(0, ["nama tidak ada", "tidak dicoba", "lancar"], "Salah ketik lagi?", "DNS tidak punya catatan untuk nama itu.", [wrong(kinds.at(1)!, "Belum sampai ke server mana pun. IP-nya saja tidak ada.", same), wrong(kinds.at(2)!, "Situs lain lancar, jadi jaringannya tersambung.", other)]),
];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Periksa berurutan: jaringan, lalu nama, lalu server.", display: now.after, says: "Urut dari depan.", complete: true });

/* 4. A new case: one move, and three customers with three stories. */

const OLD = "192.0.2.40", NEW = "192.0.2.90";
const bakery = (): Experiment => ({
  ask: "Kasus baru. Situs kue-bibi.contoh pindah server, lalu tiga pelanggan mengeluh.", more: `IP lamanya ${OLD}, yang baru ${NEW}. Server lama sudah mati.`, task: "Periksa HP mereka.",
  display: sheet([["IP lama", OLD], ["IP baru", NEW]], [], ["kue-bibi.contoh"]), says: "Satu-satu, ya, Bi.",
  moves: [{ label: "Periksa HP pelanggan", next: () => quiz(guests, "Bandingkan IP di HP-nya. Lama, baru, atau tidak ada? Lalu lihat apakah situsnya dibalas.", guestRight) }],
});
const reasons = ["Masih memakai IP lama", "Namanya salah ketik", "Server baru bermasalah"];
type Seen = [typed: string, got: string, reply: string];
const checked = ([typed, got, reply]: Seen, look: number[] = [], who = "Nenek") => sheet([["Diketik", typed], ["IP", got], ["Server", reply]], look, [`HP ${who}`]);
function guest(at: 0 | 1 | 2, who: string, now: Seen, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: `HP ${who} gagal membuka situs kue Bibi.`, task: "Apa sebabnya?", says, found, before: checked(now, [], who), after: checked(now, at === 0 ? [1] : at === 1 ? [0] : [1, 2], who), choices: reasons.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const guests = [
  guest(1, "Paman", ["kue-bibik.contoh", "nama tidak ada", "tidak dicoba"], "Ada yang lebih.", "Paman mengetik kue-bibik. Yang ada kue-bibi.", [wrong(reasons.at(0)!, "HP Paman tidak mendapat IP sama sekali.", same), wrong(reasons.at(2)!, "Belum sampai ke server mana pun.", same)]),
  guest(0, "Nenek", ["kue-bibi.contoh", OLD, "tidak dibalas"], "Namanya benar.", `HP Nenek masih menyimpan ${OLD}, dan server lamanya sudah mati.`, [wrong(reasons.at(1)!, "Namanya benar, kue-bibi.contoh.", exact), wrong(reasons.at(2)!, "HP Nenek belum sampai ke server baru.", instant)]),
  guest(2, "Tante", ["kue-bibi.contoh", NEW, "tidak dibalas"], "IP-nya sudah baru.", "HP Tante sampai ke alamat baru, tapi server-nya tidak membalas.", [wrong(reasons.at(0)!, `HP Tante memakai ${NEW}, IP yang baru.`, instant), wrong(reasons.at(1)!, "Namanya benar, kue-bibi.contoh.", exact)]),
];
const guestRight = (now: Round): Experiment => ({ ask: now.found, more: "Keluhannya sama, sebabnya berbeda. IP di HP mereka yang membedakan.", task: "Sekarang pilih yang menolong.", display: now.after, says: "Ketemu, Bi!",
  moves: [{ label: "Bantu Bibi", next: () => quiz(cures, "Nama keliru: betulkan. IP lama: tunggu, atau nyalakan lagi server lama. IP baru tapi diam: periksa server baru.", cureRight) }] });
const does = ["Betulkan nama yang diketik", "Nyalakan lagi server lama", "Periksa server baru"];
function cure(at: 0 | 1 | 2, now: Seen, then: Seen, who: string, says: string, found: string, no: Choice[]): Round {
  const others = [...no];
  return { ask: `Ini HP ${who}. Situsnya harus bisa dibuka sekarang juga.`, task: "Tindakan mana yang menolong?", says, found, before: checked(now, [], who), after: checked(then, [2], who), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const cures = [
  cure(1, ["kue-bibi.contoh", OLD, "tidak dibalas"], ["kue-bibi.contoh", OLD, "membalas"], "Nenek", "Nenek mau pesan sekarang.", "Server lama melayani sampai simpanan di HP orang habis.", [wrong(does.at(0)!, "Namanya sudah benar.", exact), wrong(does.at(2)!, "HP Nenek belum memakai IP yang baru.", patience)]),
  cure(2, ["kue-bibi.contoh", NEW, "tidak dibalas"], ["kue-bibi.contoh", NEW, "membalas"], "Tante", "Sudah alamat baru.", "Server baru dinyalakan ulang, lalu membalas.", [wrong(does.at(0)!, "Namanya sudah benar.", exact), wrong(does.at(1)!, "HP Tante sudah tidak memakai IP lama.", instant)]),
  cure(0, ["kue-bibbi.contoh", "nama tidak ada", "tidak dicoba"], ["kue-bibi.contoh", NEW, "membalas"], "Kakek", "Huruf b-nya tiga.", "Sesudah dibetulkan, DNS memberi IP dan situsnya terbuka.", [wrong(does.at(1)!, "HP Kakek tidak mendapat IP apa pun.", same), wrong(does.at(2)!, "Belum sampai ke server mana pun.", same)]),
];
const cureRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau tidak buru-buru, simpanan lama akan habis sendiri tanpa ada yang membetulkannya.", display: now.after, says: "Kuenya bisa dipesan!", complete: true });

export const NamaWebCoba = trials("coba", 1, lookup, moving, failing, bakery);
