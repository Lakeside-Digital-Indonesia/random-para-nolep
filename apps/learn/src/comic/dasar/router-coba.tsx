import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { HIGH, LOW, map, three, TOWN } from "./router-kejadian";

const target = ["Router mengirim semua paket ke arah yang sama.", "Router memilih menurut IP tujuan di paketnya."] as const;
const whole = ["Router menentukan seluruh perjalanan paket.", "Router hanya memilih langkah berikutnya."] as const;
const reads = ["Router membaca isi pesan untuk memilih jalan.", "Untuk meneruskan paket, router cukup melihat tujuannya."] as const;
const one = ["Semua paket dari satu pesan harus lewat jalan yang sama.", "Paket dari satu pesan boleh lewat jalan berbeda."] as const;
const builds = ["Router di tengah jalan menyusun pesannya.", "Yang menyusun pesan perangkat penerima. Router hanya meneruskan."] as const;
const jobs = ["Wi-Fi dan router itu satu tugas yang sama.", "Pemancar Wi-Fi mengurus sambungan tanpa kabel. Router meneruskan paket ke jaringan lain."] as const;
const ahead = ["Jalan yang awalnya tersambung pasti sampai.", "Seluruh jalannya harus tersambung sampai tujuan."] as const;
const resend = ["Pengirim harus mengganti alamat tujuan kalau jalannya putus.", "Alamat tujuannya tetap. Router yang mengganti langkah berikutnya."] as const;
const never = ["Router selalu bisa menemukan jalan.", "Kalau semua jalan putus, paketnya tidak sampai sampai ada yang diperbaiki."] as const;

/* 1. A router knows one step. */

const start = HIGH[0]!;
const following = (): Experiment => ({
  ask: "Paket sampai di router A. Router A melihat [IP] tujuannya, lalu membuka catatannya.", more: "Catatannya menyebut: untuk rumah Raka, teruskan ke B.", task: "Ikuti paketnya.",
  display: map(TOWN, { trail: [start, "A"] }, ["Paket ada di A"]), says: "A punya catatan.",
  moves: [{ label: "Teruskan dari A", next: () => ({
    feedback: "seen", ask: "A meneruskan paketnya ke B. Tugas A selesai di situ.", more: "B tidak diberi tahu jalan selanjutnya. Ia membuka catatannya sendiri.", task: "Ikuti lagi paketnya.",
    display: map(TOWN, { trail: [start, "A", "B"] }, ["Paket ada di B"]), says: "Cuma satu langkah?",
    moves: [{ label: "Teruskan dari B", next: () => ({
      feedback: "seen", ask: "Catatan B menyebut D, jadi paketnya diteruskan ke D.", more: "Tiap router memilih satu langkah berikutnya, bukan seluruh perjalanan.",
      display: map(TOWN, { trail: [start, "A", "B", "D"] }, ["Paket ada di D"]), says: "Sambung-menyambung.", moves: [{ label: "Baca catatan router", next: () => quiz(notes, "Lihat tujuan paketnya, lalu cari baris dengan tujuan yang sama. Kolom kanan langkah berikutnya.", noteRight) }],
    }) }],
  }) }],
});
const BOOK: [string, string][] = [["Rumah Dini", "ke A"], ["Rumah Raka", "ke D"], ["Sekolah", "ke E"]];
function note(row: 0 | 1 | 2, says: string, no: Round["choices"]): Round {
  const others = [...no], [goal, step] = BOOK.at(row)!, where = goal[0]!.toLowerCase() + goal.slice(1);
  return { ask: `Sebuah paket tiba di router C. Tujuannya ${where}.`, task: "Diteruskan ke router mana?", says, found: `Router C meneruskannya ${step}.`,
    before: sheet(BOOK, [], ["Tujuan", "Catatan router C"]), after: sheet(BOOK, [row], ["Tujuan", "Catatan router C"]), choices: BOOK.map(([, to], i) => i === row ? right(`Router ${to.at(-1)}`) : others.shift()!) };
}
const notes = [
  note(2, "Router E? Baru dengar.", [wrong("Router A", "A dipakai untuk paket ke rumah Dini.", target), wrong("Router D", "D dipakai untuk paket ke rumah Raka.", target)]),
  note(0, "Ini paket pulang.", [wrong("Router D", "D dipakai untuk paket ke rumah Raka, bukan ke rumah Dini.", target), wrong("Router E", "E dipakai untuk paket ke sekolah.", target)]),
  note(1, "Buat Raka.", [wrong("Router A", "A arah ke rumah Dini, bukan ke rumah Raka.", target), wrong("Router E", "E dipakai untuk paket ke sekolah.", target)]),
];
const noteRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau ada kabel putus, router saling memberi kabar, lalu mengganti catatannya. Itu sebabnya paket tadi lewat C.", display: now.after, says: "Oh, routernya!", complete: true });

/* 2. One message, two ways. */

const apart = (): Experiment => ({
  ask: "Kabelnya sudah diperbaiki. Pesan baru Dini jadi dua paket, dan nomor 1 lewat B.", more: "Sekarang B sedang penuh paket lain, jadi A memilih C untuk yang berikutnya.", task: "Kirim nomor 2.",
  display: map(TOWN, { trail: HIGH }, ["Jalan nomor 1"]), says: "Nomor 1 berangkat.",
  moves: [{ label: "Kirim nomor 2", next: () => ({
    feedback: "seen", ask: "Nomor 2 lewat C, dan sampai lebih dulu daripada nomor 1.", more: "Dua paket dari satu pesan memakai jalan yang berbeda.",
    display: map(TOWN, { trail: LOW }, ["Jalan nomor 2"]), says: "Malah menyalip!", moves: [{ label: "Cari akibatnya", next: () => quiz(effects, "Router cuma meneruskan. Yang menyusun pesan perangkat penerima, memakai nomor urut.", effectRight) }],
  }) }],
});
const effects: Round[] = [
  { ask: "Nomor 2 sampai sebelum nomor 1, lewat jalan yang berbeda.", task: "Pesannya masih terbaca benar?", says: "Aduh, terbalik.", before: map(TOWN, { trail: LOW }, ["Jalan nomor 2"]), after: sheet([["Datang pertama", "nomor 2"], ["Datang kedua", "nomor 1"], ["Dibaca", "1, lalu 2"]], [2], ["Di HP Raka"]), found: "Pesannya benar, karena disusun menurut nomor urut.",
    choices: [right("Ya, disusun dulu"), wrong("Tidak, paketnya tertukar", "HP Raka membaca nomor urutnya, bukan urutan datangnya.", builds), wrong("Tidak, jalannya beda", "Jalannya boleh berbeda. Isinya tetap sama.", one)] },
  { ask: "Router B cuma melihat nomor 1. Nomor 2 lewat C.", task: "Apakah B harus menunggu nomor 2?", says: "Kasihan B, bingung.", before: map(TOWN, { trail: HIGH, look: "B" }, ["Yang dilihat B"]), after: map(TOWN, { trail: HIGH }, ["Nomor 1 diteruskan"]), found: "Tidak perlu. B langsung meneruskan yang datang.",
    choices: [wrong("Ya, supaya lengkap", "Lengkap tidaknya diperiksa HP Raka, bukan B.", builds), right("Tidak, teruskan saja"), wrong("Ya, supaya bisa disusun", "Yang menyusun HP Raka, bukan router.", builds)] },
  { ask: "Nomor 1 sudah sampai di D.", task: "Apa yang dilihat D untuk meneruskannya?", says: "Tinggal sedikit lagi.", before: map(TOWN, { trail: [start, "A", "B", "D"] }, ["Paket ada di D"]), after: map(TOWN, { trail: HIGH }, ["Jalan nomor 1"]), found: "D melihat IP tujuannya, lalu meneruskan ke rumah Raka.",
    choices: [wrong("Router yang sudah dilewati", "Dari A atau dari C pun langkah berikutnya sama.", whole), wrong("Isi pesannya", "Router tidak perlu tahu isinya untuk memilih jalan.", reads), right("IP tujuannya")] },
];
const effectRight = (now: Round): Experiment => ({ ask: now.found, more: "Router meneruskan paket satu per satu. Pesannya baru utuh lagi di HP penerima.", display: now.after, says: "Berarti aman.", complete: true });

/* 3. The box at home does two jobs. */

const box = (wifi: string, router: string, phone: string, desk: string, look: number[] = []) => sheet([["Pemancar Wi-Fi", wifi], ["Router", router], ["HP, tanpa kabel", phone], ["Komputer, kabel", desk]], look, ["Kotak Wi-Fi di rumah Dini"]);
const twice = (): Experiment => ({
  ask: "Kotak Wi-Fi di rumah merangkap dua tugas: pemancar Wi-Fi dan router.", more: "HP Dini tersambung tanpa kabel, komputer di meja lewat kabel.", task: "Matikan pemancar Wi-Fi-nya saja.",
  display: box("nyala", "nyala", "terkirim", "terkirim"), says: "Satu kotak, dua tugas.",
  moves: [{ label: "Matikan pemancarnya", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "HP Dini terputus. Komputer di meja masih bisa mengirim paket ke luar.", more: "Yang mati cuma pemancarnya. Routernya tetap meneruskan paket.",
    display: box("mati", "nyala", "terputus", "terkirim", [0, 2]), says: "Komputernya nggak terganggu.", moves: [{ label: "Pisahkan tugasnya", next: () => quiz(tasks, "Tanpa kabel berarti memakai pemancar. Ke luar rumah berarti memakai router.", taskRight) }],
  }) }],
});
const roles = ["Pemancar Wi-Fi", "Router", "Keduanya"];
function role(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], rows: [string, string][] = [["Pemancar Wi-Fi", at === 1 ? "tidak" : "dipakai"], ["Router", at ? "dipakai" : "tidak"]];
  return { ask, task: "Tugas mana yang dipakai?", says, found, before: sheet([["Pemancar Wi-Fi", "?"], ["Router", "?"]], [], ["Kotak Wi-Fi"]), after: sheet(rows, at === 2 ? [0, 1] : Array.of(at), ["Kotak Wi-Fi"]), choices: roles.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const tasks = [
  role(1, "Komputer di meja, yang memakai kabel, mengirim paket ke rumah Raka.", "Pakai kabel, ya.", "Yang dipakai routernya.", [wrong(roles.at(0)!, "Komputernya memakai kabel, jadi tidak perlu pemancar.", jobs), wrong(roles.at(2)!, "Ke luar rumah memang lewat router, tapi kabel tidak memakai pemancar.", jobs)]),
  role(2, "HP Dini, tanpa kabel, mengirim paket ke rumah Raka.", "Kalau HP-ku?", "Pemancar untuk sampai ke kotak, router untuk ke luar rumah.", [wrong(roles.at(0)!, "Pemancar cuma sampai ke kotaknya. Ke luar rumah perlu router.", jobs), wrong(roles.at(1)!, "HP Dini tidak memakai kabel, jadi perlu pemancar juga.", jobs)]),
  role(0, "HP Dini baru mencari kotak itu supaya tersambung. Belum ada paket ke luar rumah.", "Baru menyambung.", "Yang dipakai pemancarnya.", [wrong(roles.at(1)!, "Belum ada paket yang diteruskan ke luar rumah.", jobs), wrong(roles.at(2)!, "Router baru dipakai kalau ada paket ke luar rumah.", jobs)]),
];
const taskRight = (now: Round): Experiment => ({ ask: now.found, more: "Router A sampai D di luar rumah tidak memancarkan Wi-Fi. Tugasnya hanya meneruskan paket.", display: now.after, says: "Beda tugas!", complete: true });

/* 4. A new map, where a way that starts well may end nowhere. */

const CAMPUS = three("Kampus", "Rumah Nenek", ["P", "Q", "R", "S", "T"]);
type Cut = [string, string];
const parcel = (): Experiment => ({
  ask: "Kasus baru. Kakak mengirim gambar dari kampus ke rumah Nenek.", more: "Dari router P ada tiga jalan: lewat Q, R atau S. Hujan deras memutus beberapa kabel.", task: "Lihat kabel mana yang putus.",
  display: map(CAMPUS, {}, ["Sebelum hujan"]), says: "Semoga ada jalan.",
  moves: [{ label: "Lihat kabelnya", next: () => quiz(ways, "Ikuti tiap jalan dari P sampai T. Jalan dengan satu saja tanda silang tidak bisa dipakai.", wayRight) }],
});
const middle = ["Q", "R", "S"];
function way(at: 0 | 1 | 2, cut: Cut[], says: string): Round {
  const via = middle.at(at)!;
  return { ask: "Tanda silang berarti kabelnya putus. Paketnya ada di router P.", task: "Lewat router mana paketnya bisa sampai?", says, found: `Paketnya sampai lewat ${via}.`,
    before: map(CAMPUS, { trail: ["Kampus", "P"], cut }, ["Paket ada di P"]), after: map(CAMPUS, { trail: ["Kampus", "P", via, "T", "Rumah Nenek"], cut }, ["Jalan paketnya"]),
    choices: middle.map((name, i) => i === at ? right(`Lewat ${name}`) : cut.some(pair => pair[0] === "P" && pair[1] === name)
      ? wrong(`Lewat ${name}`, `Kabel dari P ke ${name} sudah putus.`, ahead) : wrong(`Lewat ${name}`, `P ke ${name} tersambung, tapi kabel ${name} ke T putus.`, ahead)) };
}
const ways = [
  way(1, [["Q", "T"], ["P", "S"]], "Yang atas kelihatannya bisa."),
  way(2, [["P", "Q"], ["R", "T"]], "Hujan lagi, pindah lagi."),
  way(0, [["R", "T"], ["S", "T"]], "Dua-duanya putus di ujung."),
];
const wayRight = (now: Round): Experiment => ({ ask: now.found, more: "Kakak tidak perlu melihat peta ini. Router saling memberi kabar, lalu P memilih langkahnya.", task: "Sekarang tebak akibat kabel lain.", display: now.after, says: "Ketemu jalannya!",
  moves: [{ label: "Putuskan kabel lain", next: () => quiz(ends, "Hitung jalan yang masih utuh. Selama ada satu, router bisa memilihnya. Alamat tujuan tidak berubah.", endRight) }] });
const all: Cut[] = [["Q", "T"], ["R", "T"], ["S", "T"]];
const ends: Round[] = [
  { ask: "Sekarang semua kabel menuju T putus.", task: "Apa yang terjadi dengan paketnya?", says: "Habis sudah.", before: map(CAMPUS, { trail: ["Kampus", "P"], cut: all }, ["Paket ada di P"]), after: map(CAMPUS, { trail: ["Kampus", "P"], cut: all }, ["Tidak ada jalan"]), found: "Paketnya tidak sampai, karena tidak ada jalan yang utuh.",
    choices: [wrong("Router mencari terus", "Paket tidak disimpan selamanya. Tanpa jalan, paketnya dibuang.", never), right("Tidak sampai dulu"), wrong("Lompat langsung ke T", "Paket cuma bisa lewat sambungan yang ada.", never)] },
  { ask: "Kabel Q ke T putus. Jalan lewat R dan S masih utuh.", task: "Apa yang harus diganti Kakak?", says: "Repot, dong?", before: map(CAMPUS, { cut: [["Q", "T"]] }, ["Kabel yang putus"]), after: map(CAMPUS, { trail: ["Kampus", "P", "R", "T", "Rumah Nenek"], cut: [["Q", "T"]] }, ["Jalan paketnya"]), found: "Tidak ada yang perlu diganti. Router memilih jalan lain.",
    choices: [wrong("IP tujuannya", "Rumah Nenek tetap sama, jadi tujuannya juga sama.", resend), wrong("Isi gambarnya", "Isi paket tidak dipakai untuk memilih jalan.", reads), right("Tidak ada")] },
  { ask: "Tadi semua kabel ke T putus. Sekarang kabel R ke T sudah diperbaiki.", task: "Bagaimana gambarnya bisa lengkap?", says: "Akhirnya nyambung.", before: map(CAMPUS, { cut: [["Q", "T"], ["S", "T"]] }, ["Sesudah diperbaiki"]), after: map(CAMPUS, { trail: ["Kampus", "P", "R", "T", "Rumah Nenek"], cut: [["Q", "T"], ["S", "T"]] }, ["Jalan kiriman ulang"]), found: "Paket yang hilang dikirim ulang, lewat R.",
    choices: [right("Paket hilang dikirim ulang"), wrong("Router T melengkapinya", "Router cuma meneruskan. Ia tidak punya isi yang hilang.", builds), wrong("Alamatnya diganti dulu", "Tujuannya tetap rumah Nenek.", resend)] },
];
const endRight = (now: Round): Experiment => ({ ask: now.found, more: "Banyak jalan membuat jaringan tahan kerusakan. Tapi minimal satu jalan harus utuh.", display: now.after, says: "Oh, begitu cara kerjanya.", complete: true });

export const RouterCoba = trials("coba", 1, following, apart, twice, parcel);
