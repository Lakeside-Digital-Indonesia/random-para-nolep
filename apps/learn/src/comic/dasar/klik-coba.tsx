import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { STAGES, trail } from "./klik-kejadian";
import { SECOND, SITE } from "./nama-web-kejadian";

const role = ["Semua pekerjaan dilakukan browser.", "Tiap tahap punya pekerjanya sendiri. Browser membaca alamat di awal dan menggambar di akhir."] as const;
const order = ["Urutannya boleh ditukar.", "Tiap tahap memakai hasil dari tahap sebelumnya."] as const;
const kept = ["Semua tahap diulang dari awal tiap kali.", "Yang masih disimpan HP, misalnya IP, tidak perlu dicari lagi."] as const;
const before = ["Gejalanya selalu sama, di tahap mana pun putusnya.", "Yang terlihat bergantung pada tahap yang berhenti. Tahap sebelumnya tetap sempat bekerja."] as const;
const page = ["Kalau halamannya tampil, semuanya sudah selesai.", "Program halaman bisa menyusul. Tombolnya diam sampai program itu datang."] as const;

/* 1. Six jobs, two at a time. */

const walking = (): Experiment => ({
  ask: "Tahap 1, layar merasakan jari Dini. Tahap 2, [browser] membaca alamat yang ada di link.", more: "Keduanya terjadi di HP Dini.", task: "Ikuti dua tahap berikutnya.",
  display: trail({ seen: 2, look: [0, 1] }, ["Tahap 1 dan 2"]), says: "Itu masih di HP-ku.",
  moves: [{ label: "Tahap 3 dan 4", next: () => ({
    feedback: "seen", ask: "Tahap 3, [DNS] memberi [IP] untuk klub-moci.contoh. Tahap 4, paketnya diteruskan router demi router.", more: "Sekarang sudah di luar HP Dini.", task: "Ikuti dua tahap terakhir.",
    display: trail({ seen: 4, look: [2, 3] }, ["Tahap 3 dan 4"]), says: "Jauh juga jalannya.",
    moves: [{ label: "Tahap 5 dan 6", next: () => ({
      feedback: "seen", ask: "Tahap 5, server mengirim isi halamannya lewat jalan pulang. Tahap 6, browser menggambarnya.", more: "Browser bekerja dua kali: di awal dan di akhir.",
      display: trail({ look: [4, 5] }, ["Tahap 5 dan 6"]), says: "Lengkap, enam!", moves: [{ label: "Tebak pekerjanya", next: () => quiz(workers, "Mengubah nama jadi angka: DNS. Meneruskan paket: router. Membaca alamat dan menggambar: browser.", workerRight) }],
    }) }],
  }) }],
});
const WHO: [string, number][] = [["Browser", 5], ["DNS", 2], ["Router", 3]];
function worker(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Siapa yang mengerjakannya?", says, found, before: trail({ seen: 0 }, ["Enam pekerjaan"]), after: trail({ look: [WHO[at]![1]] }, ["Enam pekerjaan"]), choices: WHO.map(([label], i) => i === at ? right(label) : others.shift()!) };
}
const workers = [
  worker(1, `Nama ${SITE} diubah jadi ${SECOND}.`, "Jadi angka.", "DNS yang mencarikan IP dari nama.", [wrong("Browser", "Browser yang memintanya. Yang punya catatannya DNS.", role), wrong("Router", "Router baru bekerja sesudah IP-nya diketahui.", order)]),
  worker(2, "Paket Dini sampai di persimpangan, lalu dipilihkan langkah berikutnya.", "Belok mana, nih?", "Router yang memilih langkah berikutnya.", [wrong("Browser", "Browser ada di HP Dini, bukan di tengah jalan.", role), wrong("DNS", "DNS cuma memberi IP. Yang meneruskan paket router.", role)]),
  worker(0, "Isi halaman sudah datang, lalu tulisan dan fotonya muncul di layar.", "Muncul!", "Browser yang menggambar halamannya.", [wrong("DNS", "Pekerjaan DNS sudah selesai di tahap 3.", role), wrong("Router", "Router cuma meneruskan paket. Ia tidak menggambar.", role)]),
];
const workerRight = (now: Round): Experiment => ({ ask: now.found, more: "Tidak ada satu pun yang mengerjakan semuanya. Masing-masing cuma tahu bagiannya.", display: now.after, says: "Kerja beramai-ramai.", complete: true });

/* 2. Why it has to be this order. */

const packet = (to: string, state: string, look: number[] = []) => sheet([["Ke", to], ["Paketnya", state]], look, ["Paket dari HP Dini"]);
const swapping = (): Experiment => ({
  ask: "Dini penasaran: bagaimana kalau tahap 3 dilewati, supaya lebih cepat?", more: "Tahap 3 itu DNS, yang mencarikan IP.", task: "Berangkatkan paketnya tanpa DNS.",
  display: packet("?", "siap"), says: "Potong jalan, ah.",
  moves: [{ label: "Berangkat tanpa DNS", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Paketnya tertahan. Bagian Ke masih kosong, jadi router tidak tahu harus meneruskan ke mana.", task: "Kembalikan DNS ke tempatnya.",
    display: packet("kosong", "tertahan", [0, 1]), says: "Nggak bisa dipotong.",
    moves: [{ label: "Kembalikan DNS", next: () => ({
      feedback: "seen", ask: "IP-nya terisi, dan paketnya berangkat.", more: "Tiap tahap memakai hasil tahap sebelumnya. Itu yang membuat urutannya begini.",
      display: packet(SECOND, "berangkat", [0, 1]), says: "Oh, saling menunggu.", moves: [{ label: "Cari alasan urutan", next: () => quiz(whys, "Tanya: tahap ini memerlukan apa, dan siapa yang menghasilkannya?", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Browser belum menggambar apa pun sebelum server mengirim.", task: "Kenapa harus menunggu?", says: "Nggak sabar.", before: trail({ seen: 5, look: [5] }, ["Tahap 6 menunggu"]), after: trail({ look: [4, 5] }, ["Dari 5 ke 6"]), found: "Yang digambar isi halamannya, dan isi itu datang dari server.",
    choices: [wrong("Browser perlu istirahat", "Browser siap sejak tadi. Yang belum ada isinya.", order), right("Isinya belum datang"), wrong("Fotonya terlalu besar", "Halaman kecil pun harus datang dulu.", order)] },
  { ask: "Dini mengetuk link lain di Klub Moci. Kali ini tahap 3 hampir tidak memakan waktu.", task: "Kenapa?", says: "Lebih cepat, ya?", before: trail({ look: [2] }, ["Ketukan kedua"]), after: trail({ look: [2] }, ["IP masih disimpan"]), found: "HP Dini masih menyimpan IP Klub Moci dari ketukan tadi.",
    choices: [right("IP-nya masih disimpan"), wrong("DNS mengenali Dini", "DNS tidak perlu tahu siapa yang mencari.", kept), wrong("Halamannya tidak dikirim", "Halamannya lain, jadi tetap harus dikirim server.", kept)] },
  { ask: "Alamat di link dibaca dulu sebelum DNS dihubungi.", task: "Kenapa urutannya begitu?", says: "Baca dulu.", before: trail({ seen: 2, look: [1] }, ["Tahap 2 dulu"]), after: trail({ look: [1, 2] }, ["Dari 2 ke 3"]), found: "DNS perlu nama situsnya, dan nama itu ada di alamat.",
    choices: [wrong("DNS bekerja lebih lambat", "Cepat atau lambat tidak menentukan urutannya.", order), wrong("Supaya alamatnya tersimpan", "Bukan itu gunanya. Yang diperlukan nama situsnya.", order), right("DNS perlu nama situsnya")] },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau tahu apa yang dibutuhkan tiap tahap, urutannya tidak perlu dihafal.", display: now.after, says: "Masuk akal!", complete: true });

/* 3. A hole in the row, to be filled with one of three. */

const filling = (): Experiment => ({
  ask: "Raka menggambar enam tahap itu untuk temannya. Satu kotak lupa diisi.", task: "Isi kotak yang kosong.",
  display: trail({ seen: 0 }, ["Gambar Raka"]), says: "Coba kuingat dulu.", moves: [{ label: "Lihat gambarnya", next: () => quiz(gaps, "Lihat kotak sebelum dan sesudahnya. Apa yang sudah ada, dan apa yang diperlukan berikutnya?", gapRight) }],
});
const say = (i: number) => `${STAGES[i]![0]}: ${STAGES[i]![1]}`;
function gap(at: number, offer: [number, number, number], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: `Kotak nomor ${at+1} kosong. Kotak lainnya sudah benar.`, task: "Apa isinya?", says, found, before: trail({ gone: at }, ["Gambar Raka"]), after: trail({ look: [at] }, ["Gambar Raka"]), choices: offer.map(i => i === at ? right(say(i)) : others.shift()!) };
}
const gaps = [
  gap(2, [3, 4, 2], "Sebelum router.", "DNS mencari IP, supaya paketnya punya tujuan.", [wrong(say(3), "Router sudah ada di kotak 4.", order), wrong(say(4), "Server sudah ada di kotak 5.", order)]),
  gap(4, [4, 5, 2], "Sesudah router.", "Server mengirim isi halamannya, supaya ada yang digambar.", [wrong(say(5), "Browser menggambar di kotak 6, sesudah isinya datang.", order), wrong(say(2), "DNS sudah selesai di kotak 3.", order)]),
  gap(1, [2, 1, 3], "Awal sekali.", "Browser membaca alamatnya, supaya tahu nama situsnya.", [wrong(say(2), "DNS sudah ada di kotak 3, dan ia perlu nama dari alamat.", order), wrong(say(3), "Router sudah ada di kotak 4.", order)]),
];
const gapRight = (now: Round): Experiment => ({ ask: now.found, more: "Gambar ini disederhanakan. Sebelum tahap 5, HP dan server juga saling memeriksa lewat HTTPS.", display: now.after, says: "Lengkap lagi.", complete: true });

/* 4. A new case: one of them does not work, and what that looks like. */

const breaking = (): Experiment => ({
  ask: "Kasus baru. Sekarang satu tahap dirusak, dan yang lain baik-baik saja.", more: "Mulai dari yang paling depan: layarnya tidak merasakan jari.", task: "Ketuk link-nya.",
  display: trail({ gone: 0, mark: "rusak" }, ["Tahap 1 rusak"]), says: "Ketuk, ketuk.",
  moves: [{ label: "Ketuk link", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Tidak terjadi apa-apa, bahkan tidak ada tulisan gagal.", more: "Browser tidak pernah tahu ada yang mengetuk, jadi tahap sesudahnya tidak mulai.",
    display: trail({ seen: 1, gone: 0, mark: "rusak" }, ["Berhenti di tahap 1"]), says: "Sepi.", moves: [{ label: "Rusakkan yang lain", next: () => quiz(signs, "Bayangkan tahap itu berhenti. Apa yang sudah sempat terjadi sebelumnya, dan apa yang tidak datang?", signRight) }],
  }) }],
});
const looks = ["Situs tidak ditemukan", "Lama menunggu, lalu gagal", "Tampil, tapi tombolnya diam"];
function sign(at: 0 | 1 | 2, ask: string, gone: number, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], now = trail({ gone, mark: gone === 5 ? "kurang" : "mati" }, [`Tahap ${gone+1} bermasalah`]);
  return { ask, task: "Apa yang terlihat di layar?", says, found, before: now, after: trail({ seen: gone+1, gone, mark: gone === 5 ? "kurang" : "mati" }, [`Berhenti di tahap ${gone+1}`]), choices: looks.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const signs = [
  sign(1, "DNS bekerja, tapi server Klub Moci mati. Tidak ada yang membalas.", 4, "Tahap lima.", "Paketnya berangkat, tapi tidak ada yang membalas. HP menunggu, lalu menyerah.", [wrong(looks[0]!, "IP-nya ketemu. Yang tidak ada yang membalas.", before), wrong(looks[2]!, "Isi halamannya tidak pernah datang, jadi tidak ada yang tampil.", before)]),
  sign(0, "DNS tidak bisa mencarikan IP untuk nama itu.", 2, "Tahap tiga.", "Tanpa IP, paketnya tidak berangkat. Browser langsung memberi tahu.", [wrong(looks[1]!, "Belum ada paket yang berangkat, jadi tidak ada yang ditunggu.", before), wrong(looks[2]!, "Halamannya belum diminta.", before)]),
  sign(2, "Isi halamannya datang, tapi program untuk tombolnya terhenti di jalan.", 5, "Tahap enam.", "Browser menggambar yang sudah datang. Tombolnya tampil, tapi diam.", [wrong(looks[0]!, "Situsnya ketemu. Isinya sudah datang.", before), wrong(looks[1]!, "Isinya sudah datang dan tampil. Yang kurang programnya.", page)]),
];
const signRight = (now: Round): Experiment => ({ ask: now.found, more: "Gejalanya menunjukkan sejauh mana perjalanannya.", task: "Sekarang cari tahapnya dari gejala.", display: now.after, says: "Ketahuan dari layarnya.",
  moves: [{ label: "Cari dari gejala", next: () => quiz(hunts, "Makin jauh perjalanannya, makin banyak yang sempat terlihat. Tidak ada apa-apa berarti berhenti di awal.", huntRight) }] });
const suspects: [string, number][] = [["Layar", 0], ["DNS", 2], ["Server", 4]];
function hunt(at: 0 | 1 | 2, seen: string, tried: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], stage = suspects[at]![1];
  return { ask: "Kakek mengetuk link jadwal kereta. Ini yang terlihat di HP-nya.", task: "Tahap mana yang bermasalah?", says, found, before: sheet([["Di layar", seen], ["Dicoba lagi", tried]], [], ["HP Kakek"]), after: trail({ seen: stage+1, gone: stage, mark: "rusak" }, [`Berhenti di tahap ${stage+1}`]), choices: suspects.map(([label], i) => i === at ? right(label) : others.shift()!) };
}
const hunts = [
  hunt(2, "kode 500", "tetap 500", "Lima ratus!", "Kode 500 dikirim server. Ia hidup, tapi programnya gagal.", [wrong("Layar", "Ketukannya terasa, karena ada yang tampil.", before), wrong("DNS", "Kode itu datang dari server, jadi IP-nya sudah ketemu.", before)]),
  hunt(0, "tidak berubah", "aplikasi lain diam", "Diam semua.", "Aplikasi lain juga tidak menanggapi ketukan. Layarnya yang tidak merasakan jari.", [wrong("DNS", "Kalau DNS gagal, browser menampilkan pesan.", before), wrong("Server", "Browser belum sempat meminta apa pun.", before)]),
  hunt(1, "nama tak ketemu", "ejaannya benar", "Padahal betul.", "Nama yang benar tidak dapat IP. DNS yang tidak bisa mencarikannya.", [wrong("Layar", "Ketukannya terasa, karena pesannya tampil.", before), wrong("Server", "Belum sampai ke server. IP-nya saja belum ada.", before)]),
];
const huntRight = (now: Round): Experiment => ({ ask: now.found, more: "Dulu semuanya terasa seperti internet rusak. Sekarang kamu bisa menunjuk bagiannya.", display: now.after, says: "Dari satu ketukan!", complete: true });

export const KlikCoba = trials("coba", 1, walking, swapping, filling, breaking);
