import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { sent } from "./kirim-kejadian";

const way = ["Semua yang dibuka di HP adalah kiriman ke situs.", "POST membawa data naik ke server. GET meminta data turun ke HP."] as const;
const local = ["Mengubah foto di HP berarti mengirimnya.", "Selama belum dikirim, fotonya cuma ada di HP."] as const;
const bar = ["Garis penuh berarti sudah tersimpan di situs.", "Garis di HP menghitung yang berangkat. Kode dari server yang membuktikan."] as const;
const part = ["Kiriman 80% berarti 80% fotonya ada di situs.", "Server baru menyimpan foto sesudah semua byte-nya sampai."] as const;
const same = ["Kecepatan naik sama dengan kecepatan turun.", "Arah naik sering lebih sempit. Pakai angka arahnya sendiri."] as const;
const minus = ["Lamanya dihitung dengan mengurangi.", "Ukuran dibagi banyaknya data yang lewat tiap detik."] as const;
const again = ["Kalau ragu, kirim ulang saja.", "Cek dulu. Kiriman ulang bisa membuat dua salinan."] as const;
const never = ["Tanpa kode berarti pasti tidak sampai.", "Bisa saja sampai, tapi kabarnya hilang di jalan. Karena itu perlu dicek."] as const;

/* 1. The real names of the two requests, and which way each one goes. */

const row = (want: string, code: string, page: string, look: number[] = [], legend = "Kiriman foto Dini") => sheet([["Request", want], ["Kode", code], ["Di halaman", page]], look, Array.of(legend));
const naming = (): Experiment => ({
  ask: "Mengirim file ke [server] disebut [upload]. [Request]-nya bertuliskan kirim /foto, dan isinya foto itu.", task: "Lihat tulisan aslinya.",
  display: row("kirim /foto", "?", "belum ada"), says: "Yang ini membawa isi.",
  moves: [{ label: "Lihat tulisan asli", next: () => ({
    feedback: "seen", ask: "Di dalam request, kirim ditulis [POST]. Ambil ditulis [GET].", more: "GET meminta data turun ke HP. POST membawa data naik ke server.", task: "Kirim sampai selesai kali ini.",
    display: row("POST /foto", "?", "belum ada", [0]), says: "Itu nama aslinya.",
    moves: [{ label: "Selesaikan kiriman", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Semua byte-nya sampai. Server menyimpan fotonya, lalu membalas dengan kode 201.", more: "201 berarti berhasil, dan sesuatu yang baru tersimpan.",
      display: row("POST /foto", "201", "foto Moci", [1, 2]), says: "Sekarang ada!", moves: [{ label: "Tebak arahnya", next: () => quiz(ways, "Data keluar dari HP ke situs? Naik, POST. Data datang dari situs? Turun, GET. Tidak ada yang lewat? Tanpa request.", wayRight) }],
    }) }],
  }) }],
});
const arrows = ["Naik, POST", "Turun, GET", "Tanpa request"];
function flow(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], rows = (up: string, down: string): [string, string][] => [["Dari HP ke server", up], ["Dari server ke HP", down]];
  return { ask, task: "Ke mana isinya bergerak?", says, found, before: sheet(rows("?", "?"), [], ["Isi yang lewat"]), after: sheet(rows(at === 0 ? "ada isi" : "tidak", at === 1 ? "ada isi" : "tidak"), at === 2 ? [0, 1] : Array.of(at), ["Isi yang lewat"]),
    choices: arrows.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const ways = [
  flow(1, "Raka membuka foto Moci di situs Klub Moci.", "Giliran Raka.", "Fotonya turun dari server ke HP Raka.", [wrong(arrows.at(0)!, "Raka tidak menaruh apa pun. Ia meminta foto yang sudah ada.", way), wrong(arrows.at(2)!, "Fotonya belum ada di HP Raka, jadi harus diminta.", way)]),
  flow(2, "Dini memotong pinggir foto Moci di galeri HP. Belum dikirim.", "Biar Moci di tengah.", "Fotonya cuma berubah di HP Dini.", [wrong(arrows.at(0)!, "Belum ada yang dikirim. Fotonya masih di HP.", local), wrong(arrows.at(1)!, "Fotonya dari galeri HP, bukan dari server.", way)]),
  flow(0, "Raka menulis komentar di bawah foto Moci, lalu menekan kirim.", "Lucu, katanya.", "Komentarnya naik dari HP Raka ke server.", [wrong(arrows.at(1)!, "Raka menaruh sesuatu yang baru, bukan meminta.", way), wrong(arrows.at(2)!, "Komentarnya harus sampai ke server supaya orang lain melihatnya.", local)]),
];
const wayRight = (now: Round): Experiment => ({ ask: now.found, more: "Arah naik dan turun dihitung sendiri-sendiri. Itu terasa di kiriman yang besar.", display: now.after, says: "Naik dan turun.", complete: true });

/* 2. A full bar is not yet a photo on the site. */

const proof = (left: string, code: string, page: string, look: number[] = [], who = "Dini") => sheet([["Garis di HP", left], ["Kode server", code], ["Di halaman", page]], look, [`Kiriman foto ${who}`]);
const waiting = (): Experiment => ({
  ask: "Kembali ke foto yang terputus di 80%. Server menerima sebagian byte, jadi belum menyimpannya sebagai foto.", task: "Kirim lagi dari awal.",
  display: proof("80%", "tidak ada", "tidak ada"), says: "Ulang, deh.",
  moves: [{ label: "Kirim lagi", next: () => ({
    feedback: "seen", ask: "Garisnya sudah 100%, tapi belum ada kode dari server.", more: "100% berarti semua byte sudah berangkat dari HP Dini. Belum tentu semuanya sudah tersimpan.", task: "Tunggu kode dari server.",
    display: sent(100, "menunggu server", ["Layar HP Dini"]), says: "Penuh! Sudah, kan?",
    moves: [{ label: "Tunggu kodenya", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Kode 201 datang. Baru sekarang fotonya pasti ada di situs.", more: "Garis kemajuan dibuat HP. Kode dibuat server.",
      display: proof("100%", "201", "foto Moci", [1, 2]), says: "Oh, tunggu kodenya.", moves: [{ label: "Baca kiriman lain", next: () => quiz(signs, "Lihat kode dulu. Ada 201 berarti tersimpan. Tanpa kode, lihat garisnya: belum penuh berarti belum lengkap.", signRight) }],
    }) }],
  }) }],
});
const states = ["Sudah tersimpan", "Belum pasti", "Belum tersimpan"];
function sign(at: 0 | 1 | 2, left: string, code: string, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Bagaimana keadaan fotonya di situs?", says, found, before: proof(left, code, "belum dicek", [], "Raka"), after: proof(left, code, ["ada", "perlu dicek", "tidak ada"][at]!, at === 2 ? [0] : [1], "Raka"), choices: states.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const signs = [
  sign(1, "100%", "tidak ada", "Garis di HP Raka penuh, lalu sinyalnya hilang sebelum ada kode.", "Penuh, tapi...", "Fotonya mungkin tersimpan, mungkin tidak. Kabarnya yang tidak sampai.", [wrong(states.at(0)!, "Belum ada kode dari server yang membuktikannya.", bar), wrong(states.at(2)!, "Semua byte sudah berangkat. Bisa saja sudah tersimpan.", never)]),
  sign(2, "60%", "tidak ada", "Kiriman Raka terputus waktu garisnya 60%.", "Lebih dari separuh.", "Byte-nya belum lengkap, jadi server belum menyimpannya sebagai foto.", [wrong(states.at(0)!, "Baru 60% byte yang berangkat.", part), wrong(states.at(1)!, "Kalau garisnya belum penuh, byte-nya pasti belum lengkap.", part)]),
  sign(0, "100%", "201", "Garis di HP Raka penuh, dan kode 201 sudah datang.", "Yang ini jelas.", "Server sendiri yang bilang fotonya tersimpan.", [wrong(states.at(1)!, "Kode 201 itu buktinya. Tidak perlu ragu.", bar), wrong(states.at(2)!, "201 berarti berhasil dan tersimpan.", bar)]),
];
const signRight = (now: Round): Experiment => ({ ask: now.found, more: "Sebagian situs bisa meneruskan kiriman yang terputus. Tapi tanda selesainya tetap datang dari server.", display: now.after, says: "Percaya kodenya.", complete: true });

/* 3. Up is often narrower than down. */

const count = (value: number) => value.toLocaleString("id-ID");
type Line = [size: number, up: number, down: number];
const line = ([size, up, down]: Line, time: string, look: number[] = []) => sheet([["Ukuran", `${count(size)} KB`], ["Naik tiap detik", `${count(up)} KB`], ["Turun tiap detik", `${count(down)} KB`], ["Lamanya", time]], look, ["Angka latihan"]);
const PHOTO: Line = [800, 100, 400];
const uphill = (): Experiment => ({
  ask: "Foto Moci 800 KB. Raka membukanya dalam 2 detik. Dini menebak mengirimnya juga 2 detik.", more: "Angka di sini untuk latihan.", task: "Kirim fotonya, lalu hitung waktunya.",
  display: line(PHOTO, "?", [2]), says: "Sama saja, kan?",
  moves: [{ label: "Hitung kirimannya", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "800 : 100 = 8 detik, empat kali lebih lama daripada membukanya.", more: "Di banyak sambungan rumah dan HP, arah naik lebih sempit daripada arah turun.",
    display: line(PHOTO, "8 detik", [1, 3]), says: "Naiknya lebih berat!", moves: [{ label: "Hitung yang lain", next: () => quiz(times, "Tentukan arahnya dulu. Mengirim memakai angka naik, membuka memakai angka turun. Lalu bagi ukurannya dengan angka itu.", timeRight) }],
  }) }],
});
function time(up: boolean, now: Line, ask: string, says: string, choices: Choice[]): Round {
  const [size, rise, fall] = now, by = up ? rise : fall;
  return { ask, task: "Berapa detik?", says, choices, before: line(now, "?"), after: line(now, `${size/by} detik`, [up ? 1 : 2, 3]), found: `${up ? "Naik" : "Turun"}: ${count(size)} : ${count(by)} = ${size/by} detik.` };
}
const times = [
  time(true, [1200, 200, 600], "Dini mengirim foto kedua ke situs.", "Fotonya lebih besar.", [wrong("2 detik", "Itu memakai angka turun. Mengirim memakai arah naik.", same), right("6 detik"), wrong("1.000 detik", "1.200 dikurangi 200 bukan lamanya. Ukurannya dibagi.", minus)]),
  time(false, [900, 100, 450], "Raka membuka foto Dini yang sudah ada di situs.", "Ini membuka, lho.", [wrong("9 detik", "Itu memakai angka naik. Membuka memakai arah turun.", same), wrong("450 detik", "900 dikurangi 450 bukan lamanya. Ukurannya dibagi.", minus), right("2 detik")]),
  time(true, [600, 200, 300], "Raka mengirim rekaman suara Moci ke situs.", "Meong, naik!", [right("3 detik"), wrong("2 detik", "Itu memakai angka turun. Mengirim memakai arah naik.", same), wrong("400 detik", "600 dikurangi 200 bukan lamanya. Ukurannya dibagi.", minus)]),
];
const timeRight = (now: Round): Experiment => ({ ask: now.found, more: "Itu waktu paling cepat dalam latihan. Sinyal yang putus nyambung membuatnya lebih lama.", display: now.after, says: "Lihat arahnya dulu.", complete: true });

/* 4. A new case: whether to press send again, and what comes of pressing it anyway. */

const wall = (code: string, page: string, look: number[] = []) => sheet([["Garis di HP", "100%"], ["Kode server", code], ["Di mading", page]], look, ["Gambar Kakak"]);
const poster = (): Experiment => ({
  ask: "Kasus baru. Kakak mengirim gambar ke situs mading sekolah. Garisnya penuh, lalu sinyalnya hilang.", more: "Tidak ada kode. Kakak mau langsung mengirim lagi.", task: "Tentukan langkah yang aman.",
  display: wall("tidak ada", "?"), says: "Tahan dulu, Kak.",
  moves: [{ label: "Tentukan langkahnya", next: () => quiz(steps, "Belum tahu isinya? Buka halamannya dulu. Sudah ada? Berhenti. Benar-benar tidak ada? Baru kirim lagi.", stepRight) }],
});
const does = ["Buka madingnya dulu", "Kirim lagi", "Biarkan saja"];
function step(at: 0 | 1 | 2, page: string, then: string, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Apa langkah berikutnya?", says, found, before: wall("tidak ada", page), after: wall(at === 1 ? "201" : "tidak ada", then, [2]), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const steps = [
  step(0, "belum dilihat", "satu gambar", "Sinyalnya kembali. Kakak belum tahu apakah gambarnya ada di mading.", "Ada nggak, ya?", "Di mading ternyata sudah ada satu gambar. Kodenya saja yang hilang.", [wrong(does.at(1)!, "Gambarnya sudah tersimpan. Kiriman kedua akan membuat gambar ganda.", again, { after: wall("201", "dua gambar sama", [2]) }), wrong(does.at(2)!, "Kali ini beruntung. Tanpa dicek, Kakak tidak tahu.", never)]),
  step(2, "satu gambar", "satu gambar", "Kakak sudah membuka madingnya. Gambarnya ada di sana.", "Itu gambarnya!", "Gambarnya sudah ada, jadi tidak ada yang perlu dikirim.", [wrong(does.at(0)!, "Baru saja dibuka, dan gambarnya ada.", never), wrong(does.at(1)!, "Kiriman kedua akan membuat gambar ganda.", again, { after: wall("201", "dua gambar sama", [2]) })]),
  step(1, "tidak ada", "satu gambar", "Kakak sudah membuka madingnya dua kali. Gambarnya tidak ada.", "Kosong.", "Kali ini kode 201 datang, dan gambarnya ada satu.", [wrong(does.at(0)!, "Sudah dibuka dua kali, dan memang tidak ada.", never), wrong(does.at(2)!, "Gambarnya tidak ada di mading, jadi perlu dikirim lagi.", part)]),
];
const stepRight = (now: Round): Experiment => ({ ask: now.found, more: "HP tidak tahu hasilnya. Halamannya yang tahu.", task: "Hitung akibat menekan kirim berkali-kali.", display: now.after, says: "Cek dulu, baru kirim.",
  moves: [{ label: "Hitung salinannya", next: () => quiz(copies, "Hitung baris yang lengkap, ada kodenya atau tidak. Yang tidak lengkap tidak menjadi gambar.", copyRight) }] });
type Try = "lengkap, 201" | "lengkap, tanpa kode" | "berhenti 40%";
function copy(tries: [Try, Try, Try], says: string, choices: Choice[]): Round {
  const table = (look: number[] = []) => sheet(tries.map((one, i) => [`Tekan ke-${i+1}`, one]), look, ["Kiriman yang diterima server"]), full = tries.flatMap((one, i) => one.startsWith("lengkap") ? Array.of(i) : []);
  return { ask: "Raka menekan kirim tiga kali untuk gambar yang sama. Situs ini menyimpan tiap kiriman yang lengkap.", task: "Berapa gambar yang muncul di mading?", says, choices, before: table(), after: table(full), found: `Yang lengkap ${full.length} kiriman, jadi ${full.length} gambar.` };
}
const copies = [
  copy(["lengkap, tanpa kode", "berhenti 40%", "lengkap, 201"], "Tiga kali tekan.", [wrong("1 gambar", "Yang pertama juga lengkap, walau kodenya hilang di jalan.", never), right("2 gambar"), wrong("3 gambar", "Yang kedua berhenti di 40%, jadi tidak tersimpan.", part)]),
  copy(["lengkap, tanpa kode", "lengkap, tanpa kode", "lengkap, 201"], "Sinyalnya jelek.", [wrong("1 gambar", "Dua yang pertama juga lengkap. Cuma kodenya yang hilang.", never), wrong("2 gambar", "Ketiganya lengkap.", never), right("3 gambar")]),
  copy(["berhenti 40%", "berhenti 40%", "lengkap, 201"], "Dua kali gagal.", [right("1 gambar"), wrong("2 gambar", "Dua yang pertama tidak lengkap, jadi tidak digabung jadi gambar.", part), wrong("3 gambar", "Cuma yang terakhir yang lengkap.", part)]),
];
const copyRight = (now: Round): Experiment => ({ ask: now.found, more: "Sebagian situs mengenali kiriman yang sama dan menyimpannya sekali saja. Jangan mengandalkan itu.", display: now.after, says: "Pantas ada yang ganda.", complete: true });

export const KirimCoba = trials("coba", 1, naming, waiting, uphill, poster);
