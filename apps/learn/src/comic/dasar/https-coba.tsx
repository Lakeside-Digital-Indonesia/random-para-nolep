import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { MIXED, passing, SECRET, SITE } from "./https-kejadian";

const cover = ["HTTPS menyembunyikan semuanya, termasuk situs yang dibuka.", "Isi dan halamannya teracak. Nama situsnya masih bisa terlihat di jalan."] as const;
const plain = ["HTTP biasa juga menutup isinya.", "HTTP mengirim isi apa adanya. Yang mengacak HTTPS."] as const;
const proof = ["Server boleh mengaku bernama apa saja.", "HP mencocokkan nama di sertifikat dengan nama yang diketik."] as const;
const dates = ["Sertifikat berlaku selamanya.", "Sertifikat ada batas waktunya, dan HP memeriksanya."] as const;
const honest = ["Gembok berarti situsnya jujur.", "Gembok cuma soal jalur dan nama. Situs penipu juga bisa punya gembok."] as const;
const near = ["Nama yang mirip pasti situs yang sama.", "Satu huruf atau satu bagian yang berbeda sudah situs lain."] as const;
const last = ["Situsnya ditentukan bagian paling kiri.", "Baca dari kanan. Bagian paling kanan yang menentukan pemiliknya."] as const;
const place = ["Wi-Fi umum selalu berbahaya.", "Yang dicek jalur dan namanya. Dengan HTTPS, isinya tertutup di Wi-Fi mana pun."] as const;
const stored = ["Pemilik Wi-Fi bisa melihat semua yang ada di HP.", "Yang terlihat cuma yang lewat di jaringannya."] as const;

/* 1. Mixed up on the way, and what still shows. */

const closing = (): Experiment => ({
  ask: `Sekarang ${SITE} memakai [HTTPS]. Isinya diacak di HP Dini sebelum berangkat.`, more: "Yang bisa mengembalikannya cuma HP Dini dan server tujuannya.", task: "Kirim pesan yang sama.",
  display: passing("/tamu", SECRET, "Di HP Dini"), says: "Dibungkus dulu.",
  moves: [{ label: "Kirim lewat HTTPS", next: () => ({
    feedback: "seen", ask: "Dari sisi perpustakaan, halaman dan isinya cuma tampak seperti huruf acak.", more: "Nama situsnya masih terlihat, karena paketnya harus sampai ke situ.", task: "Lihat di server Klub Moci.",
    display: passing("teracak", MIXED, "Dilihat dari perpustakaan", [1, 2]), says: "Nggak kebaca!",
    moves: [{ label: "Lihat di server", next: () => ({
      feedback: "seen", mood: "Senang", ask: "Di server tujuan, tulisannya kembali seperti semula.", more: "Tandanya di layar bisa gembok, tulisan https://, atau tidak adanya peringatan “Tidak aman”.",
      display: passing("/tamu", SECRET, "Di server Klub Moci", [1, 2]), says: "Rahasianya aman.", moves: [{ label: "Tebak yang terlihat", next: () => quiz(views, "Tanya dulu: sudah ada yang dikirim atau belum? Kalau sudah, memakai HTTPS atau tidak?", viewRight) }],
    }) }],
  }) }],
});
const parts = ["Cuma nama situsnya", "Semuanya", "Tidak ada sama sekali"];
function view(at: 0 | 1 | 2, ask: string, says: string, found: string, after: [page: string, inside: string, who: string, site?: string], no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Apa yang bisa dibaca?", says, found, before: passing("?", "?", after[2], [], "?"), after: passing(after[0], after[1], after[2], at === 0 ? [0] : [0, 1, 2], after[3]), choices: parts.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const views = [
  view(0, "Raka membuka halaman /foto lewat HTTPS di Wi-Fi kafe. Lihat dari sisi kafe.", "Giliran Raka.", "Kafe cuma bisa tahu Raka membuka Klub Moci, bukan halaman mana.", ["teracak", MIXED, "Dilihat dari kafe"], [wrong(parts.at(1)!, "Halaman dan isinya sudah teracak.", plain), wrong(parts.at(2)!, "Paketnya harus sampai ke Klub Moci, jadi nama situsnya masih terlihat.", cover)]),
  view(1, "Situs lama masih memakai HTTP. Raka menulis SAMPAI NANTI di situ. Lihat dari sisi kafe.", "Situsnya sudah tua.", "Tanpa HTTPS, halaman dan isinya terbaca.", ["/tamu", "SAMPAI NANTI", "Dilihat dari kafe", "situs-lama.contoh"], [wrong(parts.at(0)!, "Itu kalau memakai HTTPS. Situs ini masih HTTP.", plain), wrong(parts.at(2)!, "HTTP tidak menutup apa pun.", plain)]),
  view(2, "Raka mengetik pesan panjang di HP, tapi belum menekan kirim. Lihat dari sisi kafe.", "Masih mikir.", "Belum ada paket yang lewat, jadi tidak ada yang bisa dibaca.", ["tidak ada", "tidak ada", "Dilihat dari kafe", "tidak ada"], [wrong(parts.at(0)!, "Raka belum mengirim apa pun ke situs mana pun.", stored), wrong(parts.at(1)!, "Pesannya masih di HP Raka.", stored)]),
];
const viewRight = (now: Round): Experiment => ({ ask: now.found, more: "HTTPS menutup isi di jalan. Situs tujuannya tetap tahu apa yang kamu kirim.", display: now.after, says: "Tertutup di jalan saja.", complete: true });

/* 2. Whether it is the right server at the other end. */

const paper = (typed: string, shown: string, until: string, look: number[] = []) => sheet([["Diketik", typed], ["Di sertifikat", shown], ["Masa berlaku", until]], look, ["Diperiksa HP Dini"]);
const checking = (): Experiment => ({
  ask: "Mengacak belum cukup. HP Dini juga perlu tahu bahwa di ujung sana memang Klub Moci.", more: "Server menunjukkan [sertifikat], bukti bahwa ia pemegang nama itu.", task: "Cocokkan namanya.",
  display: paper(SITE, "?", "?"), says: "Kayak kartu anggota.",
  moves: [{ label: "Cocokkan namanya", next: () => ({
    feedback: "seen", ask: "Namanya sama, dan masih berlaku. HP Dini melanjutkan.", more: "Sertifikat dikeluarkan pihak yang dipercaya HP, sesudah memeriksa pemegang namanya.", task: "Coba kalau server lain yang mengaku.",
    display: paper(SITE, SITE, "masih", [0, 1]), says: "Cocok!",
    moves: [{ label: "Server lain mengaku", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Server itu tidak punya sertifikat untuk nama Klub Moci. HP Dini berhenti dan menampilkan peringatan.", more: "Pesannya belum dikirim.",
      display: paper(SITE, "tidak ada", "tidak ada", [1]), says: "Ketahuan mengaku-aku.", moves: [{ label: "Periksa yang lain", next: () => quiz(papers, "Cocokkan nama huruf demi huruf. Kalau sama, lihat masa berlakunya.", paperRight) }],
    }) }],
  }) }],
});
const rulings = ["Lanjut, semuanya cocok", "Berhenti, namanya beda", "Berhenti, sudah habis"];
function paperOf(at: 0 | 1 | 2, typed: string, shown: string, until: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask: "Kamu jadi HP Dini. Sebuah server menunjukkan sertifikatnya.", task: "Apa keputusanmu?", says, found, before: paper(typed, shown, until), after: paper(typed, shown, until, at === 2 ? [2] : [0, 1]), choices: rulings.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const papers = [
  paperOf(1, "bus-desa.contoh", "bus-desi.contoh", "masih", "Mirip, ya.", "Desa dan desi itu dua nama berbeda.", [wrong(rulings.at(0)!, "Lihat huruf terakhir sebelum titik: a dan i.", near), wrong(rulings.at(2)!, "Masa berlakunya masih ada. Yang beda namanya.", dates)]),
  paperOf(2, "kue-bibi.contoh", "kue-bibi.contoh", "habis kemarin", "Namanya sama.", "Namanya cocok, tapi masa berlakunya sudah habis.", [wrong(rulings.at(0)!, "Masa berlakunya habis kemarin.", dates), wrong(rulings.at(1)!, "Namanya sama persis.", proof)]),
  paperOf(0, "les-renang.contoh", "les-renang.contoh", "masih", "Yang ini?", "Namanya sama persis dan masih berlaku.", [wrong(rulings.at(1)!, "Namanya sama sampai huruf terakhir.", proof), wrong(rulings.at(2)!, "Masa berlakunya masih ada.", dates)]),
];
const paperRight = (now: Round): Experiment => ({ ask: now.found, more: "HP melakukannya sendiri tiap kali. Kalau muncul peringatan, jangan diteruskan sebelum tahu sebabnya.", display: now.after, says: "HP-ku teliti.", complete: true });

/* 3. The lock says nothing about whoever is behind the name. */

const OTHER = "klub-mocii.contoh", screen = (address: string, asks: string, look: number[] = [], who = "Layar HP Dini") => sheet([["Alamat", address], ["Gembok", "ada"], ["Meminta", asks]], look, [who]);
const prize = (): Experiment => ({
  ask: "Dini menerima pesan: selamat, kamu menang boneka Moci! Ada link di bawahnya.", more: "Dini melihat gemboknya, lalu mengira situsnya pasti benar.", task: "Buka dan perhatikan alamatnya.",
  display: screen("?", "?"), says: "Boneka Moci!",
  moves: [{ label: "Perhatikan alamatnya", next: () => ({
    feedback: "seen", mood: "Kaget", ask: `Alamatnya ${OTHER}, dengan dua huruf i. Itu bukan Klub Moci.`, more: "Gemboknya asli: jalurnya tertutup, dan sertifikatnya memang untuk nama itu.", task: "Pikirkan arti gembok itu.",
    display: screen(OTHER, "sandi Dini", [0, 2]), says: "Hampir saja.",
    moves: [{ label: "Apa arti gemboknya?", next: () => ({
      feedback: "seen", ask: "Gembok memberi tahu dua hal: jalurnya tertutup, dan namanya cocok. Ia tidak tahu pemiliknya jujur.", more: "Pemegang nama apa pun bisa mendapat sertifikat untuk nama itu.",
      display: screen(OTHER, "sandi Dini", [1]), says: "Jadi namanya yang kucek.", moves: [{ label: "Cari alamat yang asli", next: () => quiz(names, "Cocokkan huruf demi huruf. Lalu baca dari kanan: bagian sebelum .contoh harus sama persis.", nameRight) }],
    }) }],
  }) }],
});
type Address = [address: string, miss?: string, belief?: readonly [string, string]];
/** Three addresses, all of them with a lock. Only one is the name on the card. */
function name(real: string, all: Address[], says: string, where: string): Round {
  const at = all.findIndex(([, miss]) => !miss), table = (look: number[] = []) => sheet(all.map(([address], i) => [`${i+1}`, address]), look, ["Semuanya punya gembok"]);
  return { ask: `Di ${where} tertulis alamat aslinya: ${real}.`, task: "Mana yang sama persis?", says, found: `Yang asli nomor ${at+1}.`, before: table(), after: table(Array.of(at)), choices: all.map(([, miss, belief], i) => miss && belief ? wrong(`Nomor ${i+1}`, miss, belief) : right(`Nomor ${i+1}`)) };
}
const names = [
  name("koperasi.contoh", [["koperasi.hadiah.contoh", "Baca dari kanan: ini milik hadiah.contoh. Kata koperasi cuma ditaruh di depannya.", last], ["kopersi.contoh", "Huruf a-nya hilang satu.", near], ["koperasi.contoh"]], "Gembok semua.", "kartu anggota Ibu"),
  name("puskesmas.contoh", [["puskesmas.contoh"], ["puskesmas-login.contoh", "Ada tambahan -login. Itu nama lain, dan bisa dipegang siapa saja.", near], ["puskesmas.masuk.contoh", "Baca dari kanan: ini milik masuk.contoh.", last]], "Mirip-mirip.", "papan puskesmas"),
  name("sekolah.contoh", [["sekolahh.contoh", "Huruf h-nya dobel di belakang.", near], ["sekolah.contoh"], ["sekolah.nilai.contoh", "Baca dari kanan: ini milik nilai.contoh.", last]], "Satu lagi.", "surat dari sekolah"),
];
const nameRight = (now: Round): Experiment => ({ ask: now.found, more: "Kalau ragu, jangan ikuti link-nya. Ketik sendiri alamat yang kamu tahu.", display: now.after, says: "Eja pelan-pelan.", complete: true });

/* 4. A new case: the name, the way, and what is asked, all at once. */

const REAL = "toko-sepatu.contoh";
const shopping = (): Experiment => ({
  ask: `Kasus baru. Ibu di kafe mau belanja di ${REAL}, lewat Wi-Fi kafe.`, more: "Ibu ragu karena pernah dengar Wi-Fi umum selalu berbahaya.", task: "Periksa layarnya sebelum memutuskan.",
  display: sheet([["Alamat", "?"], ["Gembok", "?"], ["Meminta", "?"]], [], ["Layar HP Ibu"]), says: "Kita cek dulu, Bu.",
  moves: [{ label: "Periksa layarnya", next: () => quiz(shops, "Cek namanya dulu, huruf demi huruf. Kalau benar, lihat gemboknya sebelum mengirim yang rahasia.", shopRight) }],
});
const acts = ["Masuk saja", "Tutup, namanya bukan itu", "Tunda, jalurnya terbuka"];
function shop(at: 0 | 1 | 2, rows: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (look: number[] = []) => sheet([["Alamat", rows[0]], ["Gembok", rows[1]], ["Meminta", "sandi Ibu"]], look, ["Layar HP Ibu"]);
  return { ask: `Ibu mau masuk ke ${REAL}. Ini yang tampil.`, task: "Apa yang sebaiknya Ibu lakukan?", says, found, before: table(), after: table(at === 1 ? [0] : at === 2 ? [1] : [0, 1]), choices: acts.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const shops = [
  shop(1, ["toko-sepatuu.contoh", "ada"], "Ada gemboknya, lho.", "Huruf u-nya dobel. Itu situs lain, walau punya gembok.", [wrong(acts.at(0)!, "Gemboknya ada, tapi namanya bukan toko itu.", honest), wrong(acts.at(2)!, "Jalurnya tertutup. Yang salah namanya.", honest)]),
  shop(2, [REAL, "tidak ada"], "Namanya benar.", "Tanpa HTTPS, sandi Ibu bisa terbaca di jalan. Tunggu sampai ada gemboknya.", [wrong(acts.at(0)!, "Sandi yang dikirim lewat HTTP bisa terbaca di jalan.", plain), wrong(acts.at(1)!, "Namanya sama persis.", near)]),
  shop(0, [REAL, "ada"], "Padahal di Wi-Fi umum.", "Namanya benar, dan jalurnya tertutup. Wi-Fi kafe boleh dipakai.", [wrong(acts.at(1)!, "Namanya sama persis.", near), wrong(acts.at(2)!, "Gemboknya ada. Isinya tertutup walau lewat Wi-Fi umum.", place)]),
];
const shopRight = (now: Round): Experiment => ({ ask: now.found, more: "Urutannya: nama dulu, baru gembok.", task: "Sekarang tebak apa yang diketahui pemilik Wi-Fi.", display: now.after, says: "Tenang, Bu.",
  moves: [{ label: "Tebak yang diketahui", next: () => quiz(knows, "Yang tidak lewat jaringan tidak terlihat. Yang lewat HTTPS cuma terlihat nama situsnya. Yang lewat HTTP terlihat semua.", knowRight) }] });
const seen = ["Situs dan isinya", "Nama situsnya saja", "Tidak tahu"];
function know(at: 0 | 1 | 2, ask: string, rows: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], table = (look: number[] = []) => sheet([["Lewat Wi-Fi kafe", rows[0]], ["HTTPS", rows[1]]], look, ["Kegiatan Ibu"]);
  return { ask, task: "Apa yang bisa diketahui pemilik Wi-Fi?", says, found, before: table(), after: table(at === 2 ? [0] : [1]), choices: seen.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const knows = [
  know(2, "Ibu melihat foto liburan di galeri HP.", ["tidak", "tidak perlu"], "Pantai!", "Fotonya tidak lewat jaringan, jadi tidak terlihat.", [wrong(seen.at(0)!, "Tidak ada yang dikirim atau diminta.", stored), wrong(seen.at(1)!, "Ibu tidak membuka situs apa pun.", stored)]),
  know(1, "Ibu memilih sepatu merah di toko-sepatu.contoh, yang memakai HTTPS.", ["ya", "ya"], "Yang merah, ya.", "Yang terlihat Ibu membuka toko sepatu. Sepatu mana, tidak.", [wrong(seen.at(0)!, "Halaman dan isinya teracak.", plain), wrong(seen.at(2)!, "Paketnya tetap harus sampai ke toko itu.", cover)]),
  know(0, "Ibu membaca resep di situs lama yang masih memakai HTTP.", ["ya", "tidak"], "Masak apa, Bu?", "Tanpa HTTPS, halaman dan isinya ikut terbaca.", [wrong(seen.at(1)!, "Itu kalau memakai HTTPS.", plain), wrong(seen.at(2)!, "Halamannya lewat jaringan kafe.", stored)]),
];
const knowRight = (now: Round): Experiment => ({ ask: now.found, more: "Wi-Fi umum boleh dipakai. Untuk yang rahasia, cek nama dan gemboknya.", display: now.after, says: "Nggak perlu takut.", complete: true });

export const HttpsCoba = trials("coba", 1, closing, checking, prize, shopping);
