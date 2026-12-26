import type { Display, Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { shelf } from "./lokasi-kejadian";

const mixed = ["Alamat dan isi itu angka yang sama.", "Alamat menunjuk kotaknya. Isi adalah angka di dalam kotak itu."] as const;
const beside = ["Kotak di sebelahnya ikut terbaca atau ikut berubah.", "Yang dibaca atau ditulis hanya kotak dengan alamat yang disebut."] as const;
const over = ["Menulis berarti menambah ke isi yang lama.", "Menulis mengganti isi lama dengan angka yang baru."] as const;
const old = ["Isi lama tetap tersimpan sesudah ditulis.", "Menulis mengganti isi lama dengan angka yang baru."] as const;
const change = ["Yang ditulis cukup perubahannya.", "Yang ditulis adalah hasil akhirnya, karena isi lama diganti."] as const;
const one = ["Isi kotak lain ikut menentukan hasil tulisan.", "Instruksi menulis hanya mengubah alamat yang disebut."] as const;
const moved = ["Membaca memindahkan isinya, jadi kotak asalnya kosong.", "Membaca tidak mengubah isi. Kotak asalnya tetap."] as const;
const twin = ["Salinan ikut berubah saat salah satunya ditulis.", "Dua alamat berdiri sendiri, walau isinya pernah sama."] as const;
const trace = ["Langkah yang keliru bisa ditebak dari angkanya saja.", "Cocokkan alamat di tiap langkah dengan daftar alamatnya."] as const;
const undo = ["Data yang tertimpa pulih sendiri sesudah langkahnya diperbaiki.", "Isi lama sudah diganti. Kotak itu harus ditulis lagi."] as const;

const FIRST = 40;
const box = (address: number) => address - FIRST;
const put = (cells: number[], address: number, value: number) => cells.map((was, i) => i === box(address) ? value : was);
const ram = (cells: number[], legend: string, ...look: number[]): Display => shelf(cells, ["Kotak: isi", "Bawah: alamat", legend].filter(Boolean), { first: FIRST, look: look.map(box) });

/* 1. An address stays, and it is not what is inside. */

const START = [5, 3, 8, 3, 1, 6];
const numbered = (): Experiment => ({
  ask: "Koin dan nyawa kembali 3. Sekarang tiap kotak di [RAM] punya nomor tetap.",
  more: "Nomor itu disebut alamat memori, atau alamat saja. Angka di dalam kotak disebut isi.",
  display: ram(START, ""), says: "Jadi punya nomor.",
  moves: [{ label: "Pergi ke alamat 43", next: () => ({
    feedback: "seen", ask: "Koin Dini disimpan di alamat 43. Isinya 3.", more: "Alamat 41 juga berisi 3, tapi HP tidak tertukar lagi karena alamatnya lain.",
    display: ram(START, "", 43), says: "Ketemu!",
    moves: [{ label: "Cari data lain", next: () => quiz(reads, "Cari alamatnya di bawah kotak. Lalu baca angka di dalam kotak itu.", readRight) }],
  }) }],
});
const readAt = (what: string, ask: string, address: number, says: string, choices: Round["choices"]): Round => ({
  ask: `${what} disimpan di alamat ${address}.`, task: ask, says, choices, before: ram(START, ""), after: ram(START, "", address), found: `Alamat ${address} berisi ${START[box(address)]}.`,
});
const reads = [
  readAt("Level Moci", "Moci sekarang di level berapa?", 45, "Sudah jauh, lho.", [wrong("Level 1", "Itu isi alamat 44, kotak di sebelahnya.", beside), right("Level 6"), wrong("Level 45", "45 itu alamatnya. Levelnya ada di dalam kotak.", mixed)]),
  readAt("Sisa waktu", "Tinggal berapa detik?", 42, "Buruan!", [right("8 detik"), wrong("42 detik", "42 itu alamatnya. Sisa waktunya ada di dalam kotak.", mixed), wrong("3 detik", "Itu isi alamat 43, kotak di sebelahnya.", beside)]),
  readAt("Jumlah musuh", "Ada berapa musuh?", 44, "Awas, Moci!", [wrong("44 musuh", "44 itu alamatnya. Jumlahnya ada di dalam kotak.", mixed), wrong("3 musuh", "Itu isi alamat 43, kotak di sebelahnya.", beside), right("1 musuh")]),
];
const readRight = (now: Round): Experiment => ({ ask: now.found, more: "RAM asli punya miliaran alamat. Tiap alamat menunjuk delapan bit, jadi satu foto memakai banyak alamat.", display: now.after, says: "Gampang dicari!", complete: true });

/* 2. Writing replaces one box and leaves the rest. */

const PAID = put(START, 43, 4);
const write = (): Experiment => ({
  ask: "Koin Dini 3, di alamat 43. Dini dapat 1 koin.", more: "[CPU] akan menulis 4 ke alamat 43.", task: "Perhatikan apa yang berubah.",
  display: ram(START, "", 43), says: "Kali ini harus benar.",
  moves: [{ label: "Tulis 4 ke alamat 43", next: () => ({
    feedback: "seen", ask: "Isi alamat 43 berubah dari 3 jadi 4. Alamatnya tetap 43.", more: "Angka 4 mengganti angka 3. Isi yang lama tidak disimpan di mana pun.",
    display: ram(PAID, "", 43), says: "Koinku nambah!",
    moves: [{ label: "Tebak tulisan lain", next: () => quiz(writes, "Lihat alamat yang ditulis. Kalau yang ditanya alamat lain, isinya tetap.", writeRight) }],
  }) }],
});
function writing(cells: number[], value: number, address: number, asked: number, says: string, choices: Round["choices"]): Round {
  const now = put(cells, address, value), kept = asked !== address;
  return { ask: `CPU menulis ${value} ke alamat ${address}.`, task: `Sesudah itu, berapa isi alamat ${asked}?`, says, choices, before: ram(cells, ""), after: ram(now, "", address),
    found: kept ? `Alamat ${address} jadi ${value}. Alamat ${asked} tetap ${now[box(asked)]}.` : `Alamat ${address} berubah dari ${cells[box(address)]} jadi ${value}.` };
}
const second = put(PAID, 44, 9), third = put(second, 42, 2);
const writes = [
  writing(PAID, 9, 44, 45, "Musuhnya banyak!", [right("6"), wrong("9", "Angka 9 ditulis ke alamat 44, bukan 45.", beside), wrong("0", "Alamat 45 tidak disebut, jadi tidak dikosongkan.", beside)]),
  writing(second, 2, 42, 42, "Waktunya mepet.", [wrong("8", "8 itu isi lama. Sudah diganti.", old), wrong("10", "8 dan 2 tidak dijumlahkan. Isi lama diganti.", over), right("2")]),
  writing(third, 7, 41, 40, "Dapat nyawa!", [wrong("7", "Angka 7 ditulis ke alamat 41, bukan 40.", beside), right("5"), wrong("0", "Alamat 40 tidak disebut, jadi tidak dikosongkan.", beside)]),
];
const writeRight = (now: Round): Experiment => ({ ask: now.found, more: "Cuma satu kotak yang berubah.", display: now.after, says: "Tepat!", moves: [{ label: "Cari sebabnya", next: () => why(now) }] });
function why(now: Round, slip?: string): Experiment {
  const no = (label: string, miss: string) => ({ label, assessment: { thought: one[0], truth: one[1] }, next: () => why(now, miss) });
  return {
    feedback: slip ? "wrong" : null, ask: slip ?? now.found, task: "Kenapa kotak lain tidak ikut berubah?", display: now.after, says: slip ? "Bukan itu." : "Kenapa, ya?",
    moves: [
      no("Kotak lain sudah penuh", "Kotak yang sudah berisi tetap bisa ditulis lagi."),
      { label: "Hanya satu alamat disebut", assessment: "correct", next: () => ({
        ask: "Instruksi menulis menyebut dua hal: angkanya dan alamatnya.", more: "Isi bisa berganti terus. Alamat tetap, jadi kotaknya selalu bisa ditemukan lagi.", display: now.after, says: "Tetangga aman.", complete: true,
      }) },
      no("Angka barunya kecil", "Angka besar pun hanya mengubah kotak dengan alamat yang disebut."),
    ],
  };
}

/* 3. Give the instruction, then copy without losing the first. */

const PLAY = [5, 3, 8, 4, 1, 6];
function order(cells: number[], address: number, value: number, ask: string, says: string, choices: Round["choices"]) {
  const now = put(cells, address, value);
  return { cells: now, round: { ask, task: "Instruksi mana yang harus dijalankan CPU?", says, choices, before: ram(cells, "", address), after: ram(now, "", address), found: `Alamat ${address} harus berisi ${value}.` } };
}
const hurt = order(PLAY, 41, 2, "Nyawa Moci 3, di alamat 41. Moci kena paku dan nyawanya berkurang 1.", "Aduh, Moci!", [wrong("Tulis 41 ke alamat 2", "Terbalik. 41 itu alamatnya, 2 itu isinya.", mixed), right("Tulis 2 ke alamat 41"), wrong("Tulis 1 ke alamat 41", "Isi lama akan diganti 1, jadi nyawanya tinggal 1.", change)]);
const won = order(hurt.cells, 43, 7, "Koin Dini 4, di alamat 43. Dini dapat 3 koin lagi.", "Asyik, koin!", [right("Tulis 7 ke alamat 43"), wrong("Tulis 3 ke alamat 43", "Isi lama akan diganti 3, jadi koinnya malah berkurang.", change), wrong("Tulis 43 ke alamat 7", "Terbalik. 43 itu alamatnya, 7 itu isinya.", mixed)]);
const time = order(won.cells, 42, 18, "Sisa waktu 8 detik, di alamat 42. Dini dapat tambahan 10 detik.", "Lega sedikit.", [wrong("Tulis 10 ke alamat 42", "Isi lama akan diganti 10, padahal seharusnya 18.", change), wrong("Tulis 42 ke alamat 18", "Terbalik. 42 itu alamatnya, 18 itu isinya.", mixed), right("Tulis 18 ke alamat 42")]);
const orders = [hurt, won, time];
const command = () => quiz(orders.map(({ round }) => round), "Hitung dulu angka barunya. Lalu tulis angka itu ke alamat datanya.", orderRight);
const orderRight = (now: Round): Experiment => ({
  ask: now.found.replace("harus berisi", "sekarang berisi"), more: "CPU membaca isi lama, menghitung, lalu menulis hasilnya ke alamat yang sama.", display: now.after, says: "Beres!",
  moves: [{ label: "Coba menyalin", next: () => quiz(copies(orders.find(({ round }) => round.found === now.found)!.cells), "Membaca tidak mengubah isi. Yang berubah cuma alamat yang ditulis.", copyRight) }],
});
function copies(cells: number[]): Round[] {
  const level = put(cells, 44, 6), lives = put(level, 40, 2);
  return [
    { ask: "Level Moci 6, di alamat 45. CPU membacanya, lalu menulis angka itu ke alamat 44.", task: "Berapa isi alamat 45 sekarang?", says: "Disalin dulu.", before: ram(cells, "", 45), after: ram(level, "", 45, 44), found: "Alamat 45 tetap 6. Alamat 44 juga jadi 6.",
      choices: [wrong("0", "Isinya dibaca, bukan dipindahkan.", moved), wrong("1", "1 itu isi lama alamat 44. Isinya tidak ditukar.", moved), right("6")] },
    { ask: "Nyawa Moci 2, di alamat 41. CPU membacanya, lalu menulis angka itu ke alamat 40.", task: "Berapa isi alamat 41 sekarang?", says: "Salin lagi.", before: ram(level, "", 41), after: ram(lives, "", 41, 40), found: "Alamat 41 tetap 2. Alamat 40 juga jadi 2.",
      choices: [right("2"), wrong("5", "5 itu isi lama alamat 40. Isinya tidak ditukar.", moved), wrong("0", "Isinya dibaca, bukan dipindahkan.", moved)] },
    { ask: "Level 6 sudah disalin dari alamat 45 ke 44. Sekarang CPU menulis 9 ke alamat 44.", task: "Berapa isi alamat 45?", says: "Kalau diganti?", before: ram(lives, "", 45, 44), after: ram(put(lives, 44, 9), "", 44), found: "Alamat 44 jadi 9. Alamat 45 tetap 6.",
      choices: [wrong("9", "Yang ditulis cuma alamat 44. Salinannya berdiri sendiri.", twin), right("6"), wrong("0", "Alamat 45 tidak disebut, jadi tidak dikosongkan.", beside)] },
  ];
}
const copyRight = (now: Round): Experiment => ({ ask: now.found, more: "Membaca tidak menghapus. Data yang sama boleh ada di dua alamat, dan masing-masing berubah sendiri.", display: now.after, says: "Jadi ada dua.", complete: true });

/* 4. A new case: the number is right, the address is not. */

const MAP = "Volume di alamat 60, nomor lagu di 61, menit di 62.";
const player = (cells: number[], legend: string, ...look: number[]) => shelf(cells, Array.of(legend), { first: 60, names: ["Volume", "Lagu", "Menit"], look: look.map(address => address-60) });
const song = (): Experiment => ({
  ask: `Kasus baru, pemutar lagu Raka. ${MAP}`, more: "Volumenya 5 dan yang diputar lagu nomor 3. Raka lalu memilih lagu nomor 12.",
  display: player([5, 3, 2], "RAM pemutar lagu"), says: "Raka ganti lagu.",
  moves: [{ label: "Putar lagu 12", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Volumenya jadi 12 dan suaranya keras sekali. Lagunya tetap nomor 3.", more: "Raka tidak menyentuh volume. Aplikasinya punya catatan instruksi yang tadi dijalankan.",
    display: player([12, 3, 0], "Sesudah memilih lagu 12", 60), says: "Berisik!",
    moves: [{ label: "Buka catatannya", next: () => quiz(faults, "Volume di 60, lagu di 61, menit di 62. Cek tiap langkah: angka itu data apa, dan alamatnya punya siapa?", faultRight) }],
  }) }],
});
function fault(goal: string, steps: [string, string, string], spot: 0 | 1 | 2, told: string, fine: string[], says: string): Round {
  const rows = steps.map((step, i): [string, string] => [`Langkah ${i+1}`, step]);
  return { ask: MAP, more: `Raka mau ${goal}.`, task: `Langkah mana yang salah alamat?`, says, before: sheet(rows, [], ["Catatan instruksi"]), after: sheet(rows, Array.of(spot), ["Yang salah alamat"]), found: `Langkah ${spot+1} menulis ${told}.`,
    choices: steps.map((_, i) => i === spot ? right(`Langkah ${i+1}`) : wrong(`Langkah ${i+1}`, `Langkah ${i+1} ${fine[i]}, dan alamatnya sudah betul.`, trace)) };
}
const faults = [
  fault("volume 5, lagu 12, menit 0", ["Tulis 5 ke 60", "Tulis 12 ke 60", "Tulis 0 ke 62"], 1, "nomor lagu ke alamat volume", ["menulis volume", "", "menulis menit"], "Yang mana, ya?"),
  fault("volume 4, lagu 8, menit 0", ["Tulis 8 ke 62", "Tulis 4 ke 60", "Tulis 0 ke 62"], 0, "nomor lagu ke alamat menit", ["", "menulis volume", "menulis menit"], "Besoknya salah lagi."),
  fault("volume 6, lagu 9, menit 0", ["Tulis 9 ke 61", "Tulis 0 ke 62", "Tulis 6 ke 61"], 2, "volume ke alamat nomor lagu", ["menulis nomor lagu", "menulis menit", ""], "Masih ada lagi?"),
];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Angkanya betul. Yang keliru alamatnya, jadi data lain yang tertimpa.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Perbaiki langkahnya", next: () => quiz(repairs, "Lihat alamat yang ditulis. Alamat lain tidak ikut berubah, termasuk yang tadi keliru.", repairRight) }] });
function repair(broken: string, before: number[], value: number, address: number, ask: string, choices: Round["choices"], found: string, says: string): Round {
  return { ask: `${broken} Langkahnya diperbaiki jadi “Tulis ${value} ke ${address}”, lalu dijalankan.`, task: ask, says, choices, found,
    before: player(before, "Sebelum diperbaiki"), after: player(before.map((was, i) => 60+i === address ? value : was), "Sesudah diperbaiki", address) };
}
const repairs = [
  repair("Volume 5 tadi tertimpa jadi 12.", [12, 3, 0], 12, 61, "Berapa volumenya sekarang?", [wrong("5", "Alamat 60 belum ditulis lagi, jadi tidak pulih sendiri.", undo), wrong("0", "Alamat 60 tidak disebut, jadi tidak dikosongkan.", beside), right("12")], "Lagu jadi 12. Volume masih 12.", "Sudah pelan belum?"),
  repair("Menit 2 tadi tertimpa jadi 8.", [4, 3, 8], 8, 61, "Berapa menitnya sekarang?", [right("8"), wrong("2", "Alamat 62 belum ditulis lagi, jadi tidak pulih sendiri.", undo), wrong("0", "Alamat 62 tidak disebut, jadi tidak dikosongkan.", beside)], "Lagu jadi 8. Menit masih 8.", "Menitnya gimana?"),
  repair("Lagu 9 tadi tertimpa jadi 6.", [5, 6, 0], 6, 60, "Nomor lagunya sekarang?", [wrong("9", "Alamat 61 belum ditulis lagi, jadi tidak pulih sendiri.", undo), right("6"), wrong("0", "Alamat 61 tidak disebut, jadi tidak dikosongkan.", beside)], "Volume jadi 6. Lagu masih 6.", "Lagunya balik?"),
];
const repairRight = (now: Round): Experiment => ({ ask: now.found, more: "Memperbaiki alamat mencegah kesalahan berikutnya. Data yang sudah tertimpa harus ditulis lagi.", display: now.after, says: "Raka tinggal atur ulang.", complete: true });

export const LokasiCoba = trials("coba", 1, numbered, write, command, song);
