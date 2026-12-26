import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { type Choice, right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";

const verb = ["Request cukup menyebut halamannya.", "Request juga menyebut mau apa: mengambil atau mengirim."] as const;
const which = ["Server menebak halaman yang dimaksud.", "Server mencari persis halaman yang tertulis di request."] as const;
const family = ["Tiap kode harus dihafal satu-satu.", "Angka pertama sudah memberi tahu golongannya."] as const;
const dead = ["404 berarti server-nya mati.", "Kode apa pun berarti server-nya hidup dan membalas."] as const;
const silent = ["Server yang mati mengirim kode juga.", "Server yang mati tidak mengirim apa pun."] as const;
const blame = ["Kalau halaman gagal, pasti server-nya yang rusak.", "Lihat kodenya. Golongan 4 menunjuk request-nya, golongan 5 menunjuk server-nya."] as const;
const all = ["Semua yang lewat internet memakai HTTP.", "HTTP dipakai web. Panggilan suara dan game bareng biasanya punya kesepakatan sendiri."] as const;
const kept = ["Semua yang dibuka di HP memakai HTTP.", "Yang sudah tersimpan di HP dibuka tanpa request."] as const;

const asks = (want: string, path: string, code = "?", body = "?", look: number[] = [], legend = "Request, lalu response") => sheet([["Mau apa", want], ["Halaman", path], ["Kode", code], ["Isi", body]], look, Array.of(legend));

/* 1. What is written in the two messages. */

const wire = (): Experiment => ({
  ask: "HP Dini mengirim [request] ke [server]. Isinya dua hal: mau apa, dan halaman mana.", more: "Yang ini mau mengambil halaman /foto, dengan ejaan yang benar.", task: "Kirim request-nya.",
  display: asks("ambil", "/foto", "?", "?", [0, 1]), says: "Singkat, ya.",
  moves: [{ label: "Kirim request", next: () => ({
    feedback: "seen", ask: "Server mengirim [response]. Isinya juga dua hal: kode, dan isi halamannya.", more: "Kode 200 berarti berhasil.", task: "Cari nama kesepakatannya.",
    display: asks("ambil", "/foto", "200", "foto Moci", [2, 3]), says: "Dua ratus itu bagus.",
    moves: [{ label: "Lihat namanya", next: () => ({
      feedback: "seen", ask: "Kesepakatan cara menulis request dan response ini disebut [HTTP].", more: "HTTP bukan alat dan bukan perusahaan. Karena caranya sama, HP mana pun bisa memakai server mana pun.",
      display: asks("ambil", "/foto", "200", "foto Moci", [], "Ditulis menurut HTTP"), says: "Oh, semacam tata cara.", moves: [{ label: "Tulis request sendiri", next: () => quiz(writes, "Tanya dua hal. Mau melihat atau mau menaruh sesuatu? Lalu, halaman yang mana?", writeRight) }],
    }) }],
  }) }],
});
function write(want: string, says: string, answer: [string, string], result: string, choices: Choice[]): Round {
  return { ask: want, task: "Request mana yang cocok?", says, choices, before: sheet([["Mau apa", "?"], ["Halaman", "?"]], [], ["Request Dini"]), after: asks(answer[0], answer[1], "200", result, [0, 1]), found: `Request-nya: ${answer[0]} ${answer[1]}.` };
}
const writes = [
  write("Dini mau menulis salam di buku tamu, yang ada di halaman /tamu.", "Halo dari Dini!", ["kirim", "/tamu"], "salam tersimpan", [wrong("ambil /tamu", "Itu untuk membaca buku tamunya. Salam Dini tidak ikut terkirim.", verb), right("kirim /tamu"), wrong("kirim /foto", "Buku tamunya di halaman /tamu.", which)]),
  write("Dini mau membaca salam orang lain di halaman /tamu.", "Ada siapa saja?", ["ambil", "/tamu"], "daftar salam", [right("ambil /tamu"), wrong("kirim /tamu", "Itu untuk menaruh salam baru. Dini cuma mau membaca.", verb), wrong("ambil /salam", "Yang tertulis di alamatnya /tamu, bukan /salam.", which)]),
  write("Dini mau melihat jadwal kumpul di halaman /jadwal.", "Kapan kumpulnya?", ["ambil", "/jadwal"], "jadwal kumpul", [wrong("ambil /tamu", "Itu buku tamunya. Jadwalnya di /jadwal.", which), wrong("kirim /jadwal", "Dini mau melihat, bukan menaruh jadwal baru.", verb), right("ambil /jadwal")]),
];
const writeRight = (now: Round): Experiment => ({ ask: now.found, more: "Dengan dua hal itu, server tahu apa yang harus dikerjakan.", display: now.after, says: "Jelas dan singkat.", complete: true });

/* 2. The first digit of the code. */

const GROUPS: [string, string][] = [["2..", "berhasil"], ["4..", "request bermasalah"], ["5..", "server bermasalah"]];
const codes = (): Experiment => ({
  ask: "Kembali ke /fotto. Server mencari halaman dengan nama persis itu.", task: "Kirim request untuk /fotto.",
  display: asks("ambil", "/fotto"), says: "Dua huruf t.",
  moves: [{ label: "Kirim ke /fotto", next: () => ({
    feedback: "seen", ask: "Server hidup dan membalas: 404, halaman itu tidak ada.", more: "Server tidak menebak bahwa maksud Dini /foto.", task: "Sekarang rusakkan program di server-nya.",
    display: asks("ambil", "/fotto", "404", "halaman tidak ada", [2]), says: "Jadi server-nya yang bilang.",
    moves: [{ label: "Rusakkan programnya", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "/foto ditulis benar, tapi kodenya 500. Server hidup, programnya gagal.", more: "Angka pertama memberi tahu golongannya: 2 berhasil, 4 ada masalah di request, 5 masalah di server.",
      display: asks("ambil", "/foto", "500", "server gagal", [2]), says: "Bukan salah ketikanku.", moves: [{ label: "Baca kode lain", next: () => quiz(reads, "Lihat angka pertamanya saja. 2 berhasil, 4 masalah di request, 5 masalah di server.", readRight) }],
    }) }],
  }) }],
});
const kinds = ["Berhasil", "Masalah di request", "Masalah di server"];
function read(at: 0 | 1 | 2, code: string, says: string, meaning: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: `Dini belum pernah melihat kode ${code}.`, task: "Termasuk golongan mana?", says, found: `${code} ${meaning}.`, before: sheet(GROUPS, [], [`Kode ${code}`]), after: sheet(GROUPS, Array.of(at), [`Kode ${code}`]), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const reads = [
  read(2, "503", "Lima ratus tiga?", "berarti server-nya sedang tidak sanggup melayani", [wrong(kinds.at(0)!, "Yang berhasil diawali angka 2.", family), wrong(kinds.at(1)!, "Masalah di request diawali angka 4.", blame)]),
  read(0, "201", "Dua ratus satu?", "berarti berhasil, dan sesuatu yang baru tersimpan", [wrong(kinds.at(1)!, "Masalah di request diawali angka 4.", family), wrong(kinds.at(2)!, "Masalah di server diawali angka 5.", family)]),
  read(1, "403", "Empat ratus tiga?", "berarti halamannya ada, tapi request ini tidak diizinkan", [wrong(kinds.at(0)!, "Yang berhasil diawali angka 2.", family), wrong(kinds.at(2)!, "Server-nya baik-baik saja. Yang ditolak request-nya.", blame)]),
];
const readRight = (now: Round): Experiment => ({ ask: now.found, more: "Ada juga golongan 3, artinya halamannya pindah. HP biasanya langsung mengikutinya.", display: now.after, says: "Lihat angka depannya.", complete: true });

/* 3. A code, or nothing at all. */

const quiet = (): Experiment => ({
  ask: "Program di server sudah dibetulkan. Sekarang bandingkan dengan server yang benar-benar mati.", task: "Matikan server-nya, lalu minta /foto.",
  display: asks("ambil", "/foto", "200", "foto Moci"), says: "Kasihan server-nya.",
  moves: [{ label: "Matikan server", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Tidak ada response. HP Dini menunggu, lalu menyerah.", more: "Tidak ada kode sama sekali, bahkan 404 pun tidak. Tulisan di layar dibuat HP Dini sendiri.",
    display: asks("ambil", "/foto", "tidak ada", "tidak ada", [2, 3]), says: "Sepi sekali.", moves: [{ label: "Bedakan gejalanya", next: () => quiz(signs, "Ada kode? Berarti server hidup, dan angka depannya menunjuk masalahnya. Tidak ada kode? Tidak ada yang membalas.", signRight) }],
  }) }],
});
const causes = ["Alamat halamannya salah", "Server tidak membalas", "Program di server rusak"];
function sign(at: 0 | 1 | 2, rows: [string, string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (look: number[] = []) => sheet([["Kode", rows[0]], ["Halaman depan", rows[1]], ["Situs lain", rows[2]]], look, ["Yang terlihat"]);
  return { ask: "Raka gagal membuka satu halaman di Klub Moci. Ini hasil percobaannya.", task: "Apa yang terjadi?", says, found, before: table(), after: table(at === 0 ? [0, 1] : at === 1 ? [0, 2] : [0]), choices: causes.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const signs = [
  sign(1, ["tidak ada", "tidak terbuka", "lancar"], "Situs lain lancar.", "Server Klub Moci tidak membalas sama sekali.", [wrong(causes.at(0)!, "Kalau alamatnya yang salah, server membalas dengan 404.", silent), wrong(causes.at(2)!, "Kalau programnya rusak, server masih membalas dengan kode 5.", silent)]),
  sign(0, ["404", "terbuka", "lancar"], "Halaman depannya bisa.", "Halaman yang diminta Raka tidak ada di server.", [wrong(causes.at(1)!, "Server membalas. 404 itu kiriman darinya.", dead), wrong(causes.at(2)!, "Program yang rusak memakai kode 5. Ini 404.", blame)]),
  sign(2, ["500", "juga 500", "lancar"], "Semua halamannya begitu.", "Server hidup, tapi programnya gagal.", [wrong(causes.at(0)!, "Alamat yang salah memakai kode 404. Ini 500.", blame), wrong(causes.at(1)!, "Server membalas. 500 itu kiriman darinya.", dead)]),
];
const signRight = (now: Round): Experiment => ({ ask: now.found, more: "Kode apa pun, termasuk 404 dan 500, membuktikan ada server yang hidup dan membalas.", display: now.after, says: "404 itu kabar juga.", complete: true });

/* 4. A new case: a form that does not arrive, and what does not use HTTP at all. */

const library = (): Experiment => ({
  ask: "Kasus baru. Di situs perpustakaan desa, judul buku dikirim ke halaman /pinjam.", more: "Beberapa pinjaman tidak masuk. Server mencatat tiap request dan kodenya.", task: "Baca catatannya.",
  display: sheet([["Mau apa", "?"], ["Halaman", "?"], ["Kode", "?"]], [], ["Catatan server"]), says: "Kubantu baca.",
  moves: [{ label: "Baca catatannya", next: () => quiz(logs, "Yang benar: kirim ke /pinjam, kodenya diawali 2. Cari baris yang berbeda.", logRight) }],
});
const faults = ["Halamannya salah ketik", "Mengambil, bukan mengirim", "Server-nya bermasalah"];
function log(at: 0 | 1 | 2, rows: [string, string, string], who: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (look: number[] = []) => sheet([["Mau apa", rows[0]], ["Halaman", rows[1]], ["Kode", rows[2]]], look, [`Request dari ${who}`]);
  return { ask: `${who} mau meminjam buku, tapi pinjamannya tidak tercatat.`, task: "Apa sebabnya?", says, found, before: table(), after: table([at === 0 ? 1 : at === 1 ? 0 : 2]), choices: faults.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const logs = [
  log(1, ["ambil", "/pinjam", "200"], "Nenek", "Kodenya bagus, kok.", "Nenek cuma membuka formulirnya. Judul bukunya belum dikirim.", [wrong(faults.at(0)!, "/pinjam sudah benar, dan kodenya 200.", which), wrong(faults.at(2)!, "Kodenya 200. Server mengerjakan yang diminta: mengambil halaman.", blame)]),
  log(2, ["kirim", "/pinjam", "500"], "Paman", "Lima ratus.", "Request Paman benar, tapi program di server gagal menyimpannya.", [wrong(faults.at(0)!, "/pinjam sudah benar. Salah ketik akan jadi 404.", blame), wrong(faults.at(1)!, "Paman sudah mengirim.", verb)]),
  log(0, ["kirim", "/pinjem", "404"], "Bibi", "Hampir benar.", "Bibi menulis /pinjem. Yang ada /pinjam.", [wrong(faults.at(1)!, "Bibi sudah mengirim.", verb), wrong(faults.at(2)!, "Kodenya diawali 4, jadi server-nya baik-baik saja.", blame)]),
];
const logRight = (now: Round): Experiment => ({ ask: now.found, more: "Catatan server cukup menulis dua hal dari request dan satu dari response.", task: "Sekarang cari mana yang memakai HTTP.", display: now.after, says: "Ketemu!",
  moves: [{ label: "Pilah kegiatan", next: () => quiz(uses, "HTTP dipakai untuk halaman web. Suara panggilan dan game bareng biasanya memakai cara lain.", useRight) }] });
function use(rows: [name: string, by: string][], at: 0 | 1 | 2, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (told: boolean) => sheet(rows.map(([name, by]) => [name, told ? by : "?"]), told ? Array.of(at) : [], ["Memakai apa?"]);
  return { ask: "Tiga kegiatan ini dilakukan di HP yang sama.", task: "Mana yang memakai HTTP?", says, found, before: table(false), after: table(true), choices: rows.map(([name], i) => i === at ? right(name) : others.shift()!) };
}
const uses = [
  use([["Suara panggilan", "cara lain"], ["Game balap bareng", "cara lain"], ["Halaman jadwal bus", "HTTP"]], 2, "Yang mana web?", "Halaman jadwal bus dibuka lewat HTTP.", [wrong("Suara panggilan", "Suaranya lewat internet, tapi biasanya memakai kesepakatan lain.", all), wrong("Game balap bareng", "Game bareng biasanya punya kesepakatan sendiri supaya cepat.", all)]),
  use([["Komentar di web", "HTTP"], ["Lagu tersimpan", "tanpa request"], ["Suara panggilan", "cara lain"]], 0, "Ada yang mengirim, nih.", "Komentar di halaman web dikirim lewat HTTP.", [wrong("Lagu tersimpan", "Lagunya sudah ada di HP, jadi tidak ada request.", kept), wrong("Suara panggilan", "Suaranya lewat internet, tapi biasanya memakai kesepakatan lain.", all)]),
  use([["Foto di galeri", "tanpa request"], ["Berita di web", "HTTP"], ["Game balap bareng", "cara lain"]], 1, "Terakhir.", "Berita di web diambil lewat HTTP.", [wrong("Foto di galeri", "Fotonya sudah ada di HP, jadi tidak ada request.", kept), wrong("Game balap bareng", "Game bareng biasanya punya kesepakatan sendiri supaya cepat.", all)]),
];
const useRight = (now: Round): Experiment => ({ ask: now.found, more: "Lewat internet belum tentu memakai HTTP. Sebaliknya, aplikasi selain web juga boleh memakainya.", display: now.after, says: "Jalannya satu, caranya banyak.", complete: true });

export const HttpCoba = trials("coba", 1, wire, codes, quiet, library);
