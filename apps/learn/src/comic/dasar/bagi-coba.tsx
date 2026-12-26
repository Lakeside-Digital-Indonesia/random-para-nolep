import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { rooms } from "./bagi-kejadian";

const open = ["Proses boleh membaca ruang proses lain di RAM.", "Tiap proses hanya bisa memakai ruangnya sendiri. Sistem operasi menolak yang lain."] as const;
const empty = ["Kotak kosong boleh dipakai siapa saja langsung.", "Kotak kosong harus diminta dulu. Sistem operasi yang memberikannya."] as const;
const grab = ["Proses yang kekurangan ruang mengambil ruang tetangganya.", "Ia meminta kepada sistem operasi, dan yang diberikan hanya kotak yang kosong."] as const;
const grown = ["RAM bertambah kalau aplikasinya perlu lebih.", "Banyaknya kotak tetap. Yang berubah cuma siapa yang memakainya."] as const;
const mine = ["Ruang yang pernah dipakai proses jadi miliknya terus.", "Begitu prosesnya berhenti, ruangnya kembali kosong dan bisa diberikan lagi."] as const;
const front = ["Yang dihentikan proses yang sedang tampil.", "Sistem operasi mendahulukan yang sedang dipakai. Yang diam dan tidak tampil lebih mungkin dihentikan."] as const;
const scared = ["Kalau satu aplikasi bermasalah, isi aplikasi lain ikut rusak.", "Ruangnya terpisah, jadi isi proses lain tidak tertimpa."] as const;
const guess = ["Aplikasi yang tertutup sendiri pasti kekurangan RAM.", "Baca riwayatnya. Sebabnya bisa ruang yang kurang, bisa juga mencoba ruang lain."] as const;

/* 1. A room each, and a refusal at the wall. */

const divided = (): Experiment => ({
  ask: "Sekarang sistem operasi membagi [RAM]. Tiap proses mendapat ruangnya sendiri.", task: "Tulis lagi di keduanya.",
  display: rooms("CCCCGG  ", "        "), says: "Ada namanya sekarang.",
  moves: [{ label: "Tulis di keduanya", next: () => ({
    feedback: "seen", mood: "Senang", ask: "MOCI dan 70 sama-sama utuh, karena ditulis di ruang yang berbeda.", task: "Suruh Game membaca kotak 2.",
    display: rooms("CCCCGG  ", "MOCI70  "), says: "Moci selamat.",
    moves: [{ label: "Baca kotak 2", next: () => ({
      feedback: "seen", ask: "Ditolak. Kotak 2 ada di ruang Catatan, bukan ruang Game.", more: "Sistem operasi menolak proses yang mencoba membaca atau mengubah ruang proses lain.",
      display: rooms("CCCCGG  ", "MOCI70  ", [2]), says: "Nggak boleh ngintip.",
      moves: [{ label: "Cek HP lain", next: () => quiz(walls, "Cari garis dengan nama aplikasinya. Kotak di atas garis itu yang boleh dipakai.", wallRight) }],
    }) }],
  }) }],
});
function wall(at: 0 | 1 | 2, app: string, owners: string, holds: string, boxes: [number, number, number], whose: string, says: string, no: [Round["choices"][number], Round["choices"][number]]): Round {
  const rest = [...no], good = boxes[at]!;
  return { ask: `Ini RAM ${whose}, yang sudah dibagi sistem operasi.`, task: `Kotak mana yang boleh dibaca ${app}?`, says, found: `Kotak ${good} ada di ruang ${app}, jadi boleh dibaca.`,
    before: rooms(owners, holds, [], whose), after: rooms(owners, holds, [good], whose), choices: boxes.map((box, i) => i === at ? right(`Kotak ${box}`) : rest.shift()!) };
}
const walls = [
  wall(1, "Lagu", "CCCLLL  ", "PR LA   ", [2, 5, 8], "HP Raka", "Ada tiga bagian.", [wrong("Kotak 2", "Kotak 2 ada di ruang Catatan.", open), wrong("Kotak 8", "Kotak 8 kosong. Lagu harus memintanya dulu.", empty)]),
  wall(0, "Peta", "PPPGGG  ", "JLN90   ", [3, 4, 7], "HP Ibu", "Peta di sebelah kiri.", [wrong("Kotak 4", "Kotak 4 ada di ruang Game, tepat di sebelahnya.", open), wrong("Kotak 7", "Kotak 7 kosong. Peta harus memintanya dulu.", empty)]),
  wall(2, "Lukis", "CCC  KKK", "PR   KUE", [1, 5, 6], "HP Kakek", "Ada celah di tengah.", [wrong("Kotak 1", "Kotak 1 ada di ruang Catatan.", open), wrong("Kotak 5", "Kotak 5 kosong. Lukis harus memintanya dulu.", empty)]),
];
const wallRight = (now: Round): Experiment => ({ ask: now.found, more: "Kotak milik proses lain ditolak. Kotak kosong harus diminta dulu kepada sistem operasi.", display: now.after, says: "Tiap proses punya ruangnya.", complete: true });

/* 2. More room while it runs, and room given back. */

const longer = (): Experiment => ({
  ask: "Ruang Catatan sudah penuh dengan MOCI. Dini mau menambah dua huruf, KU.", task: "Coba tulis KU.",
  display: rooms("CCCCGG  ", "MOCI70  "), says: "Moci-ku!",
  moves: [{ label: "Tulis KU", next: () => ({
    feedback: "seen", ask: "Catatan meminta dua kotak lagi. Sistem operasi memberinya kotak 7 dan 8.", more: "Ruang satu proses tidak harus bersebelahan.", task: "Sekarang hapus KU.",
    display: rooms("CCCCGGCC", "MOCI70KU", [7, 8]), says: "Lompat ke ujung!",
    moves: [{ label: "Hapus KU", next: () => ({
      feedback: "seen", ask: "Kotak 7 dan 8 tidak diperlukan lagi, jadi dikembalikan.", more: "Ruang sebuah proses bisa bertambah dan berkurang selama ia berjalan. Pengembaliannya tidak selalu langsung.",
      display: rooms("CCCCGG  ", "MOCI70  ", [7, 8]), says: "Kosong lagi.",
      moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Lihat kotak mana yang kosong. Hanya kotak kosong yang bisa diberikan.", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Catatan meminta dua kotak. Sistem operasi memberinya kotak 7 dan 8, bukan 5 dan 6.", task: "Kenapa bukan 5 dan 6?", says: "Padahal lebih dekat.", before: rooms("CCCCGGCC", "MOCI70KU"), after: rooms("CCCCGGCC", "MOCI70KU", [5, 6]),
    choices: [wrong("Kotaknya rusak", "Kotak 5 dan 6 berisi skor Game, jadi masih bekerja.", grab), right("Itu ruang Game"), wrong("Harus paling ujung", "Letaknya bebas, asal kotaknya kosong.", empty)], found: "Kotak 5 dan 6 sedang dipakai Game, jadi tidak bisa diberikan." },
  { ask: "Semua kotak di RAM HP Raka sudah dipakai. Game meminta satu kotak lagi.", task: "Apa yang terjadi pada RAM-nya?", says: "Penuh, nih.", before: rooms("GGGCCCLL", "120PR LA", [], "HP Raka"), after: rooms("GGGCCCLL", "120PR LA", [], "HP Raka"),
    choices: [wrong("Kotaknya bertambah", "HP Raka tetap punya delapan kotak.", grown), wrong("Game memakai kotak 4", "Kotak 4 ada di ruang Catatan.", grab), right("Belum ada yang bisa diberi")], found: "Tidak ada kotak kosong. Sistem operasi harus mencari ruang dulu." },
  { ask: "Proses Lagu di HP Raka berhenti, jadi kotak 7 dan 8 kosong. Lukis meminta dua kotak.", task: "Bolehkah kotak itu diberikan?", says: "Bekas Lagu, lho.", before: rooms("GGGCCC  ", "120PR   ", [], "HP Raka"), after: rooms("GGGCCCKK", "120PR   ", [7, 8], "HP Raka"),
    choices: [right("Boleh, sudah kosong"), wrong("Tidak, milik Lagu", "Prosesnya sudah berhenti, jadi ruangnya dilepas.", mine), wrong("Boleh, isi Lagu ikut", "Sistem operasi membersihkan isinya sebelum diberikan.", open)], found: "Kotak 7 dan 8 diberikan ke Lukis, sesudah isinya dibersihkan." },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Yang bisa diberikan hanya kotak kosong. Karena itu tidak ada proses yang saling menimpa.", display: now.after, says: "Adil juga.", complete: true });

/* 3. No room left: which process is likely to go. */

const tight = (): Experiment => ({
  ask: "Game tampil di layar dan meminta dua kotak lagi. Tidak ada kotak kosong.", more: "Peta tidak tampil dan sedang diam.", task: "Lihat apa yang dilakukan sistem operasi.",
  display: rooms("GGGCCCPP", "120PR JL"), says: "Mentok.",
  moves: [{ label: "Lanjutkan Game", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Sistem operasi menghentikan Peta, lalu memberikan ruangnya ke Game.", more: "Kamu sudah melihat akibatnya di materi proses: aplikasi yang tidak tampil bisa mulai dari awal.",
    display: rooms("GGGCCCGG", "120PR 50", [7, 8]), says: "Peta mengalah.",
    moves: [{ label: "Cek keadaan lain", next: () => quiz(gone, "Coret yang tampil di layar dan yang sedang bekerja. Yang tersisa paling mungkin dihentikan.", goneRight) }],
  }) }],
});
const three = ["Catatan", "Game", "Lagu"];
function go(at: 0 | 1 | 2, says: string, states: [string, string, string], no: [string, string]): Round {
  const rest = [...no], rows = three.map((name, i): [string, string] => [name, states[i]!]);
  return { ask: "RAM HP Raka penuh, dan perlu ruang lagi. Ini keadaan tiga prosesnya.", task: "Proses mana yang paling mungkin dihentikan?", says, found: `${three.at(at)} tidak tampil dan sedang diam, jadi paling mungkin dihentikan.`, before: sheet(rows, [], ["Proses di HP Raka"]), after: sheet(rows, Array.of(at), ["Proses di HP Raka"]),
    choices: three.map((name, i) => i === at ? right(name) : wrong(name, rest.shift()!, front)) };
}
const gone = [
  go(0, "Raka lagi main.", ["tidak tampil, diam", "tampil di layar", "memutar lagu"], ["Game sedang dipakai Raka di layar.", "Lagu tidak tampil, tapi sedang bekerja."]),
  go(2, "Sekarang lain lagi.", ["tampil di layar", "mengunduh arena", "tidak tampil, diam"], ["Catatan sedang dipakai Raka di layar.", "Game tidak tampil, tapi sedang mengunduh."]),
  go(1, "Kalau begini?", ["menyimpan catatan", "tidak tampil, diam", "tampil di layar"], ["Catatan sedang menyimpan pekerjaan.", "Lagu sedang dipakai Raka di layar."]),
];
const goneRight = (now: Round): Experiment => ({ ask: now.found, more: "Ini kemungkinan, bukan janji. Tiap HP punya caranya sendiri untuk memilih.", display: now.after, says: "Yang diam dulu.", complete: true });

/* 4. A new case: an app that closed by itself, and what that does to the others. */

const closed = (): Experiment => ({
  ask: "Kasus baru. Game di HP Tante tertutup sendiri.", more: "Tante takut catatannya ikut rusak, karena Catatan juga sedang berjalan.", task: "Lihat riwayat kejadian di HP Tante.",
  display: rooms("CCC  GGG", "UTG  300", [], "HP Tante"), says: "Kita cek, Tante.", moves: [{ label: "Lihat kejadiannya", next: () => quiz(faults, "Baca dua baris: apa yang dilakukan Game, dan apa akibatnya. Satu baris saja belum cukup.", faultRight) }],
});
const causes = ["RAM kurang", "Mencoba ruang lain", "Ditutup pemiliknya"];
function fault(at: 0 | 1 | 2, whose: string, says: string, rows: [string, string][], found: string, no: Round["choices"]): Round {
  const rest = [...no];
  return { ask: `Game di HP ${whose} tertutup. Ini riwayat kejadiannya.`, task: "Apa sebabnya?", says, found, before: sheet(rows, [], [`Game di HP ${whose}`]), after: sheet(rows, [0], [`Game di HP ${whose}`]), choices: causes.map((label, i) => i === at ? right(label) : rest.shift()!) };
}
const faults = [
  fault(1, "Tante", "Oh, ini.", [["Game menulis di", "kotak 2"], ["Ruang Game", "kotak 6 sampai 8"], ["Kotak kosong", "2"]], "Game mencoba menulis di kotak 2, di luar ruangnya. Sistem operasi menolak, lalu menghentikannya.",
    [wrong(causes[0]!, "Masih ada dua kotak kosong.", guess), wrong(causes[2]!, "Riwayatnya tidak menyebut Tante menutupnya.", guess)]),
  fault(0, "Paman", "Kalau HP Paman?", [["Game meminta", "3 kotak"], ["Kotak kosong", "0"], ["Tampil", "tidak"]], "Game perlu ruang, tapi tidak ada kotak kosong. Karena tidak tampil, ia dihentikan.",
    [wrong(causes[1]!, "Game meminta lewat sistem operasi. Itu cara yang benar.", empty), wrong(causes[2]!, "Riwayatnya tidak menyebut Paman menutupnya.", guess)]),
  fault(2, "Kakek", "HP Kakek gimana?", [["Kakek menekan", "Hentikan"], ["Kotak kosong", "3"], ["Ruang lain", "tidak dicoba"]], "Kakek sendiri yang menghentikan Game.",
    [wrong(causes[0]!, "Masih ada tiga kotak kosong.", guess), wrong(causes[1]!, "Game tidak mencoba ruang lain.", guess)]),
];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Sekarang lihat apa akibatnya untuk Catatan.", display: now.after, says: "Terus catatannya?",
  moves: [{ label: "Cek Catatan", next: () => quiz(harms, "Tanya dua hal: ruangnya dibagi atau tidak, dan apakah proses Catatan masih berjalan?", harmRight) }] });
const fates = ["Tetap utuh", "Tertimpa", "Berhenti juga"];
const harms: Round[] = [
  { ask: "Di HP Tante, Game mencoba menulis 99 di kotak 2. Sistem operasi menolaknya.", task: "Bagaimana isi Catatan?", says: "Catatan utang Tante.", before: rooms("CCC  GGG", "UTG  300", [], "HP Tante"), after: rooms("CCC     ", "UTG     ", [1, 2, 3], "HP Tante"),
    choices: [right(fates[0]!), wrong(fates[1]!, "Tulisannya ditolak sebelum sampai ke kotak 2.", scared), wrong(fates[2]!, "Yang dihentikan cuma Game.", scared)], found: "Catatan tetap berjalan, dan isinya masih UTG." },
  { ask: "HP latihan tanpa pembagi ruang. Game menulis 99 di kotak 2 dan 3, yang sedang dipakai Catatan.", task: "Bagaimana isi Catatan?", says: "Yang tanpa pembagi.", before: rooms(" ".repeat(8), "UTG     ", [], "HP latihan"), after: rooms(" ".repeat(8), "U99     ", [2, 3], "HP latihan"),
    choices: [wrong(fates[0]!, "Tidak ada yang menolak Game di HP ini.", open), right(fates[1]!), wrong(fates[2]!, "Catatan masih berjalan, tapi isinya berubah.", scared)], found: "Isinya berubah jadi U99, karena tidak ada yang menjaga ruangnya." },
  { ask: "RAM HP Paman penuh. Catatan tidak tampil dan diam, dan sistem operasi memerlukan ruangnya.", task: "Bagaimana proses Catatan?", says: "Paman belum menyimpan.", before: rooms("CCCGGGVV", "PR 45012", [], "HP Paman"), after: rooms("VVVGGGVV", "   45012", [1, 2, 3], "HP Paman"),
    choices: [wrong(fates[0]!, "Ruangnya diberikan ke proses lain.", mine), wrong(fates[1]!, "Tidak ditimpa diam-diam. Prosesnya dihentikan dulu.", grab), right(fates[2]!)], found: "Catatan dihentikan dulu, baru ruangnya diberikan ke Video." },
];
const harmRight = (now: Round): Experiment => ({ ask: now.found, more: "Selama sistem operasi yang membagi, isi satu proses tidak bisa ditimpa proses lain.", display: now.after, says: "Pantas perlu dibagi.", complete: true });

export const BagiCoba = trials("coba", 1, divided, longer, tight, closed);
