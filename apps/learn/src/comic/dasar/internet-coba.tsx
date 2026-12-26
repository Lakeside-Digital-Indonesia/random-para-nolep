import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { HIGH, LOW, world } from "./internet-kejadian";

const centre = ["Internet itu satu komputer pusat.", "Internet adalah banyak jaringan yang saling tersambung."] as const;
const indoors = ["Wi-Fi menyala berarti sudah di internet.", "Rumah baru ikut internet kalau jaringannya tersambung ke jaringan lain."] as const;
const everyone = ["Kalau sambunganku mati, internetnya mati untuk semua orang.", "Yang terputus hanya yang tidak punya jalan lain."] as const;
const web = ["Internet dan web itu sama.", "Web hanya salah satu yang lewat internet. Obrolan dan game juga lewat situ."] as const;
const inside = ["Semua yang dilakukan di HP memakai internet.", "Yang sudah tersimpan di HP bisa dibuka tanpa internet."] as const;
const sky = ["Internet antarnegara lewat satelit.", "Sebagian besar lewat kabel di dasar laut."] as const;
const only = ["Satu kabel putus berarti seluruh jalur antarnegara putus.", "Ada beberapa kabel. Paketnya bisa lewat kabel lain."] as const;
const blame = ["Kalau ada yang gagal, pasti sambungan rumah.", "Bandingkan apa yang lancar dan yang gagal untuk mencari letaknya."] as const;

const three = (rows: [string, string][], look: number[] = [], legend = "Hasil pemeriksaan") => sheet(rows, look, Array.of(legend));

/* 1. The whole is the internet, and no part of it is. */

const joining = (): Experiment => ({
  ask: "Elang, Pari, Rusa dan Lebah adalah perusahaan penyedia sambungan. Sebutannya [ISP].", more: "Rumah Dini tersambung ke Elang, rumah Raka ke Lebah.", task: "Sambungkan jaringan mereka.",
  display: world({ hidden: ["Pari", "Rusa"] }, ["Belum saling tersambung"]), says: "Masih terpisah.",
  moves: [{ label: "Sambungkan", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Sekarang semuanya tersambung. Gabungan semua jaringan ini yang disebut internet.", more: "Jaringan di rumah Dini juga ikut jadi bagiannya.",
    display: world({ whole: true }, ["Semuanya internet"]), says: "Rumahku juga?", moves: [{ label: "Tebak batasnya", next: () => quiz(borders, "Internet itu gabungan jaringan yang saling tersambung. Tanya: jaringan ini tersambung ke yang lain atau tidak?", borderRight) }],
  }) }],
});
const borders: Round[] = [
  { ask: "Dini mau menunjuk letak internet di gambar.", task: "Mana yang harus ditunjuk?", says: "Di tengah, mungkin?", before: world({}, ["Rumah dan ISP"]), after: world({ whole: true }, ["Semuanya internet"]), found: "Semuanya, termasuk rumah Dini dan rumah Raka.",
    choices: [wrong("Satu ISP di tengah", "Tidak ada satu ISP yang memegang semuanya.", centre), right("Semua jaringannya"), wrong("Komputer pusatnya", "Tidak ada komputer pusat di gambar maupun sungguhannya.", centre)] },
  { ask: "Kabel dari rumah Dini ke ISP Elang dicabut. Wi-Fi di rumah masih menyala.", task: "Rumah Dini masih tersambung ke internet?", says: "Wi-Fi-nya nyala, kok.", before: three([["Wi-Fi rumah", "nyala"], ["Kabel ke ISP", "dicabut"]], [], "Rumah Dini"), after: three([["Wi-Fi rumah", "nyala"], ["Kabel ke ISP", "dicabut"]], [1], "Rumah Dini"), found: "Tidak. Yang tersisa cuma jaringan di dalam rumah.",
    choices: [right("Tidak"), wrong("Ya, Wi-Fi-nya nyala", "Wi-Fi cuma sampai router. Jalan ke jaringan lain sudah tidak ada.", indoors), wrong("Ya, asal ada dua perangkat", "Dua perangkat itu baru jaringan rumah.", indoors)] },
  { ask: "Sebuah desa membuat jaringan sendiri, lalu menyambungkannya ke ISP Rusa.", task: "Apa yang terjadi dengan internet?", says: "Desanya ikut!", before: three([["Jaringan desa", "baru"], ["Tersambung ke", "ISP Rusa"]], [], "Desa"), after: three([["Jaringan desa", "ikut internet"], ["Tersambung ke", "ISP Rusa"]], [0], "Desa"), found: "Internet bertambah satu jaringan.",
    choices: [wrong("Tidak berubah", "Desa itu sekarang bisa bertukar paket dengan jaringan lain.", centre), wrong("Menunggu pusatnya", "Tidak ada komputer pusat. Cukup tersambung ke jaringan lain.", centre), right("Bertambah satu jaringan")] },
];
const borderRight = (now: Round): Experiment => ({ ask: now.found, more: "Internet tumbuh dengan cara itu: satu jaringan menyambung ke jaringan lain.", display: now.after, says: "Bukan komputer raksasa.", complete: true });

/* 2. Switching parts off, since there is no middle to switch off. */

const parts = (): Experiment => ({
  ask: "Pesan Dini ke Raka tadi lewat ISP Pari.", more: "Kalau internet punya pusat, mematikan pusatnya akan memutus semua orang.", task: "Matikan ISP Pari.",
  display: world({ trail: HIGH }, ["Jalan sekarang"]), says: "Apa Pari itu pusatnya?",
  moves: [{ label: "Matikan ISP Pari", next: () => ({
    feedback: "seen", ask: "Pesannya tetap sampai, lewat ISP Rusa. Jadi Pari bukan pusatnya.", more: "Router memilih jalan lain, seperti waktu satu kabel putus.", task: "Coba matikan ISP Elang juga.",
    display: world({ trail: LOW, off: ["Pari"] }, ["Pari mati"]), says: "Kalau Elang?",
    moves: [{ label: "Matikan ISP Elang", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Wi-Fi rumah Dini terputus, karena cuma memakai Elang.", more: "Rusa, Lebah dan Raka tetap tersambung. Kartu SIM di HP Dini bisa saja dari ISP lain.",
      display: world({ trail: ["Rusa", "Lebah", "Rumah Raka"], off: ["Elang", "Pari"] }, ["Yang masih tersambung"]), says: "Raka aman, aku nggak.", moves: [{ label: "Cari siapa yang terputus", next: () => quiz(cuts, "Untuk tiap rumah, tanya: masih adakah satu jalan ke jaringan lain?", cutRight) }],
    }) }],
  }) }],
});
const cuts: Round[] = [
  { ask: "Semua ISP nyala lagi. Lalu ISP Lebah mati, dan rumah Raka cuma memakai Lebah.", task: "Siapa yang terputus?", says: "Giliran Lebah.", before: world({ off: ["Lebah"] }, ["Lebah mati"]), after: world({ trail: ["Rumah Dini", "Elang", "Pari"], off: ["Lebah"] }, ["Yang masih tersambung"]), found: "Rumah Raka terputus. Rumah Dini tidak.",
    choices: [right("Rumah Raka saja"), wrong("Semua orang", "Rumah Dini, Elang, Pari dan Rusa masih saling tersambung.", everyone), wrong("Tidak ada", "Rumah Raka tidak punya jalan selain Lebah.", centre)] },
  { ask: "Lewat Wi-Fi rumah, Dini tidak bisa mengirim apa pun, karena ISP Elang mati.", task: "Apakah internetnya mati?", says: "Internet mati, nih!", before: world({ off: ["Elang"] }, ["Elang mati"]), after: world({ trail: ["Pari", "Lebah", "Rumah Raka"], off: ["Elang"] }, ["Yang masih tersambung"]), found: "Tidak. Yang putus cuma sambungan rumah Dini.",
    choices: [wrong("Ya, untuk semua orang", "Raka masih bisa bertukar pesan dengan jaringan lain.", everyone), wrong("Ya, pusatnya rusak", "Internet tidak punya pusat. Yang mati satu ISP.", centre), right("Tidak, cuma rumah Dini")] },
  { ask: "Ada yang bilang internet bisa dimatikan dengan satu tombol.", task: "Kenapa itu keliru?", says: "Satu tombol?", before: world({}, ["Semuanya nyala"]), after: world({ trail: LOW, off: ["Pari"] }, ["Pari mati, lainnya jalan"]), found: "Tidak ada satu pusat yang bisa dimatikan.",
    choices: [wrong("Tombolnya terlalu jauh", "Bukan soal jarak. Tombol seperti itu tidak ada.", centre), right("Tidak ada satu pusat"), wrong("ISP-nya cuma satu", "ISP ada banyak, dan masing-masing punya jaringan.", centre)] },
];
const cutRight = (now: Round): Experiment => ({ ask: now.found, more: "Satu jaringan bisa mati tanpa mematikan yang lain. Yang terputus hanya yang tidak punya jalan lain.", display: now.after, says: "Lega, deh.", complete: true });

/* 3. The web is one of the things that go over it. */

const screens = (page: string, chat: string, game: string, look: number[] = []) => sheet([["Halaman web", page], ["Obrolan", chat], ["Game bareng Raka", game]], look, ["Di HP Dini"]);
const using = (): Experiment => ({
  ask: "Dini membuka halaman web, aplikasi obrolan, dan game bareng Raka. Semuanya lancar.", more: "Halaman web dibuka di aplikasi pembuka web.", task: "Tutup pembuka webnya saja.",
  display: screens("terbuka", "lancar", "lancar"), says: "Tiga-tiganya jalan.",
  moves: [{ label: "Tutup pembuka web", next: () => ({
    feedback: "seen", ask: "Halamannya tertutup. Obrolan dan gamenya tetap lancar.", more: "Web cuma salah satu yang lewat internet. Obrolan dan game lewat internet tanpa web.",
    display: screens("tertutup", "lancar", "lancar", [1, 2]), says: "Oh, web itu sebagian saja.", moves: [{ label: "Pilah kegiatan lain", next: () => quiz(uses, "Tanya dua hal: apakah ada paket keluar dari HP? Kalau ada, apakah yang dibuka halaman web?", useRight) }],
  }) }],
});
const kinds = ["Web, lewat internet", "Internet, bukan web", "Tanpa internet"];
function use(at: 0 | 1 | 2, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Termasuk yang mana?", says, found, before: three([["Lewat internet", "?"], ["Halaman web", "?"]], [], "Kegiatan ini"), after: three([["Lewat internet", at === 2 ? "tidak" : "ya"], ["Halaman web", at ? "tidak" : "ya"]], at === 2 ? [0] : [0, 1], "Kegiatan ini"), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const uses = [
  use(1, "Dini menelepon Raka di pulau lain lewat aplikasi obrolan.", "Halo, Raka!", "Suaranya lewat internet, tapi tidak ada halaman web.", [wrong(kinds.at(0)!, "Dini tidak membuka halaman web. Ia memakai aplikasi obrolan.", web), wrong(kinds.at(2)!, "Raka di pulau lain, jadi suaranya harus keluar dari HP.", inside)]),
  use(2, "Dini melihat foto Moci yang tersimpan di HP. Mode pesawat menyala.", "Moci lucu.", "Fotonya sudah ada di HP, jadi tidak perlu internet.", [wrong(kinds.at(0)!, "Fotonya dibuka dari penyimpanan HP, bukan dari halaman web.", inside), wrong(kinds.at(1)!, "Mode pesawat memutus sambungan, dan fotonya tetap terbuka.", inside)]),
  use(0, "Dini membaca jadwal kapal di pembuka web.", "Kapalnya jam berapa?", "Itu halaman web, dan paketnya lewat internet.", [wrong(kinds.at(1)!, "Yang dibuka halaman, lewat pembuka web. Itu web.", web), wrong(kinds.at(2)!, "Halamannya datang dari komputer lain, jadi perlu internet.", inside)]),
];
const useRight = (now: Round): Experiment => ({ ask: now.found, more: "Internet itu jalannya. Web, obrolan dan game yang memakai jalan itu.", display: now.after, says: "Jalan dan yang lewat.", complete: true });

/* 4. A new case: over the sea, and which part is to blame. */

const abroad = (): Experiment => ({
  ask: "Kasus baru. Tante bekerja di negara lain, dan tiap malam menelepon keluarga Dini.", more: "Dini mengira suaranya naik ke satelit dulu.", task: "Lihat jalan yang sebenarnya.",
  display: three([["Jalan ke negara Tante", "?"]], [], "Lewat apa?"), says: "Tinggi sekali, ya.",
  moves: [{ label: "Lihat jalannya", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "Suaranya lewat kabel di dasar laut. Sebagian besar data antarpulau dan antarnegara begitu.", more: "Satelit dipakai di tempat yang sulit dijangkau kabel.",
    display: three([["Kabel laut", "sebagian besar"], ["Satelit", "sebagian kecil"]], [0], "Data antarnegara"), says: "Di bawah laut?!", moves: [{ label: "Pilih jalan lain", next: () => quiz(seas, "Cek dulu apakah ada kabel ke tempat itu. Satelit dipilih kalau tidak ada kabel.", seaRight) }],
  }) }],
});
const roads = ["Kabel laut A", "Kabel laut B", "Satelit"];
function sea(at: 0 | 1 | 2, ask: string, states: [string, string], says: string, found: string, no: Round["choices"]): Round {
  const others = [...no], rows: [string, string][] = [["Kabel laut A", states[0]], ["Kabel laut B", states[1]], ["Satelit", "bisa"]];
  return { ask, task: "Lewat mana datanya?", says, found, before: three(rows, [], "Jalan yang ada"), after: three(rows, Array.of(at), "Jalan yang ada"), choices: roads.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const seas = [
  sea(1, "Kabel laut A ke negara Tante putus terkena jangkar kapal.", ["putus", "tersambung"], "Yah, jangkar.", "Datanya pindah ke kabel laut B.", [wrong(roads.at(0)!, "Kabel A sedang putus.", only), wrong(roads.at(2)!, "Masih ada kabel B. Satelit biasanya untuk tempat tanpa kabel.", sky)]),
  sea(2, "Paman menelepon dari kapal di tengah laut. Tidak ada kabel yang sampai ke kapalnya.", ["tidak sampai", "tidak sampai"], "Kapalnya goyang.", "Datanya lewat satelit.", [wrong(roads.at(0)!, "Kabelnya di dasar laut, dan tidak tersambung ke kapal.", sky), wrong(roads.at(1)!, "Kabel B juga tidak tersambung ke kapal.", sky)]),
  sea(0, "Kabel B sedang diperbaiki. Dini menelepon Tante lagi.", ["tersambung", "diperbaiki"], "Halo, Tante!", "Datanya lewat kabel laut A.", [wrong(roads.at(1)!, "Kabel B sedang diperbaiki.", only), wrong(roads.at(2)!, "Masih ada kabel A. Satelit biasanya untuk tempat tanpa kabel.", sky)]),
];
const seaRight = (now: Round): Experiment => ({ ask: now.found, more: "Dua jalan membuat sambungan antarnegara lebih tahan kerusakan.", task: "Sekarang cari letak gangguan dari buktinya.", display: now.after, says: "Untung ada cadangan.",
  moves: [{ label: "Periksa gangguan", next: () => quiz(faults, "Yang lancar menunjukkan bagian yang masih baik. Cari bagian yang cuma dilewati oleh yang gagal.", faultRight) }] });
const spots = ["ISP rumah Dini", "Jalan ke luar negeri", "Satu aplikasi"];
function fault(at: 0 | 1 | 2, [near, far, other]: [string, string, string], says: string, no: Round["choices"]): Round {
  const others = [...no], rows: [string, string][] = [["Dalam negeri", near], ["Luar negeri", far], ["Tetangga, ISP lain", other]];
  return { ask: "Beberapa hal gagal di rumah Dini. Ini hasil pemeriksaannya.", task: "Di mana gangguannya?", says, found: `Gangguannya di ${["ISP rumah Dini", "jalan ke luar negeri", "satu aplikasi itu"].at(at)}.`, before: three(rows), after: three(rows, at === 0 ? [0, 2] : at === 1 ? [0, 1] : [1]), choices: spots.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const faults = [
  fault(2, ["lancar", "satu game gagal", "sama"], "Cuma game itu.", [wrong(spots.at(0)!, "Yang lain lancar lewat ISP yang sama.", blame), wrong(spots.at(1)!, "Cuma satu game yang gagal. Yang lain ke luar negeri lancar.", blame)]),
  fault(0, ["gagal", "gagal", "lancar"], "Tetangga lancar.", [wrong(spots.at(1)!, "Yang di dalam negeri juga gagal, padahal tidak lewat situ.", blame), wrong(spots.at(2)!, "Semuanya gagal, bukan cuma satu aplikasi.", blame)]),
  fault(1, ["lancar", "gagal", "sama"], "Tante nggak bisa ditelepon.", [wrong(spots.at(0)!, "Yang di dalam negeri lancar lewat ISP yang sama.", blame), wrong(spots.at(2)!, "Semua yang ke luar negeri gagal, bukan cuma satu aplikasi.", blame)]),
];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Internet terdiri dari banyak bagian. Gangguan di satu bagian belum tentu terasa di bagian lain.", display: now.after, says: "Ketahuan letaknya!", complete: true });

export const InternetCoba = trials("coba", 1, joining, parts, using, abroad);
