import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { way, type Way } from "./wifi-kejadian";

const lines = ["Garis sinyal menunjukkan bagus tidaknya internet.", "Garis sinyal hanya menunjukkan sambungan HP ke router."] as const;
const joined = ["Terhubung ke Wi-Fi berarti sudah terhubung ke internet.", "Terhubung ke Wi-Fi berarti terhubung ke router. Sesudah itu masih ada jalur ke luar."] as const;
const near = ["Semua gangguan sembuh kalau HP didekatkan ke router.", "Mendekat hanya menolong sambungan HP ke router."] as const;
const shared = ["Kalau beberapa perangkat gagal, berarti semuanya rusak.", "Cari bagian yang dipakai bersama oleh semua yang gagal."] as const;
const other = ["Satu aplikasi gagal berarti internetnya mati.", "Coba aplikasi lain. Kalau lancar, jalurnya masih tersambung."] as const;
const cell = ["Data seluler lewat router di rumah juga.", "Data seluler lewat menara, tanpa router di rumah."] as const;
const cure = ["Ganti sambungan selalu membuat pesan terkirim.", "Ganti sambungan hanya menolong kalau yang putus sambungan itu."] as const;

const path = (now: Way, ...legend: string[]) => way(now, legend.length ? legend : ["Tanpa kabel", "Lewat kabel"]);

/* 1. What the lines measure. */

const parts = (): Experiment => ({
  ask: "Kotak Wi-Fi disebut [router]. HP tersambung ke router tanpa kabel.", more: "Dari router, pesan keluar rumah ke komputer perantara, baru ke HP Raka.", task: "Lihat bagian yang diukur garis sinyal.",
  display: path({}), says: "Jadi jalurnya dua bagian.",
  moves: [{ label: "Lihat garis sinyal", next: () => ({
    feedback: "seen", ask: "Garis sinyal cuma mengukur gelombang radio antara HP dan router.", more: "Bagian sesudah router tidak ikut diukur, jadi bisa putus tanpa terlihat di HP.",
    display: path({ look: 0 }, "Yang diukur", "Tidak diukur"), says: "Cuma sampai situ?", moves: [{ label: "Tebak garis sinyalnya", next: () => quiz(meters, "Tanya dulu: yang dibahas ini HP ke router, atau bagian sesudah router?", meterRight) }],
  }) }],
});
const meters: Round[] = [
  { ask: "Kabel dari router ke luar rumah putus. HP Dini tetap dekat dengan router.", task: "Garis sinyal di HP jadi bagaimana?", says: "Hmm, kabelnya putus.", before: path({ cut: 1 }), after: path({ cut: 1, look: 0 }), found: "Garis sinyalnya tetap penuh.",
    choices: [wrong("Kosong", "Yang putus sesudah router. HP ke router masih tersambung.", lines), right("Tetap penuh"), wrong("Tinggal separuh", "Garis sinyal tidak mengukur kabel ke luar.", lines)] },
  { ask: "Dini membawa HP-nya ke halaman belakang. Garis sinyalnya tinggal satu.", task: "Sambungan mana yang melemah?", says: "Jauh juga, ya.", before: path({ bars: 1 }), after: path({ bars: 1, look: 0 }), found: "Yang melemah sambungan HP ke router.",
    choices: [right("HP ke router"), wrong("Router ke luar", "Router dan kabelnya tidak ikut pindah.", lines), wrong("Keduanya", "Yang menjauh cuma HP-nya. Kabel ke luar tidak berubah.", lines)] },
  { ask: "Di HP Dini tertulis: terhubung ke Wi-Fi.", task: "Apa yang sudah pasti?", says: "Katanya terhubung.", before: path({ under: ["?", "?"] }), after: path({ under: ["nyala", "?"], look: 0 }), found: "Yang pasti cuma HP tersambung ke router.",
    choices: [wrong("Internetnya jalan", "Tulisan itu tidak memeriksa jalur sesudah router.", joined), wrong("Pesannya akan sampai", "Masih ada jalur ke luar dan komputer perantara.", joined), right("HP tersambung ke router")] },
];
const meterRight = (now: Round): Experiment => ({ ask: now.found, more: "Wi-Fi itu sambungan dari HP ke router. Internet baru ada sesudah router tersambung ke luar.", display: now.after, says: "Beda, ternyata!", complete: true });

/* 2. Finding the place by trying other things on the same way. */

const probe = (): Experiment => ({
  ask: "Kembali ke pesan yang tidak terkirim. HP ke router tersambung, sesudah itu belum tahu.", task: "Coba putar video di HP yang sama.",
  display: path({ under: ["nyala", "?"] }), says: "Kita selidiki.",
  moves: [{ label: "Putar video", next: () => ({
    feedback: "seen", ask: "Videonya juga tidak jalan. Jadi bukan cuma aplikasi obrolan yang gagal.", task: "Coba buka video di laptop Ibu, di Wi-Fi yang sama.",
    display: sheet([["Garis sinyal", "penuh"], ["Obrolan di HP", "gagal"], ["Video di HP", "gagal"], ["Laptop Ibu", "?"]], [2], ["Bukti sejauh ini"]), says: "Video juga nggak mau.",
    moves: [{ label: "Coba laptop Ibu", next: () => ({
      feedback: "seen", mood: "Kaget", ask: "Laptop Ibu juga gagal. Yang putus jalur dari router ke luar rumah.", more: "Semua yang gagal tadi melewati jalur itu.",
      display: path({ cut: 1, look: 1, under: ["nyala", "?"] }), says: "Oh, di situ!", moves: [{ label: "Baca bukti lain", next: () => quiz(proofs, "Cari apa yang gagal dan apa yang lancar. Bagian yang dilewati yang lancar berarti masih tersambung.", proofRight) }],
    }) }],
  }) }],
});
const proofs: Round[] = [
  { ask: "Di hari lain, video di HP Dini lancar. Cuma obrolannya yang gagal.", task: "Apa artinya?", says: "Sekarang lain lagi.", before: sheet([["Garis sinyal", "penuh"], ["Video di HP", "lancar"], ["Obrolan di HP", "gagal"]], [], ["Bukti"]), after: path({ under: ["nyala", "mati"], look: 2 }), found: "Komputer perantara obrolannya sedang mati.",
    choices: [wrong("Router ke luar putus", "Video lancar lewat jalur itu, jadi jalurnya tersambung.", other), right("Perantaranya mati"), wrong("Garis sinyalnya salah", "Garis sinyal cuma mengukur HP ke router, dan itu memang tersambung.", lines)] },
  { ask: "Garis sinyal HP Dini kosong. Di laptop Ibu, video dan obrolan lancar.", task: "Apa artinya?", says: "Ibu lancar, aku nggak.", before: sheet([["Garis sinyal HP", "kosong"], ["HP Dini", "gagal"], ["Laptop Ibu", "lancar"]], [], ["Bukti"]), after: path({ bars: 0, cut: 0, look: 0 }), found: "Yang putus sambungan HP Dini ke router.",
    choices: [wrong("Router ke luar putus", "Laptop Ibu lancar lewat jalur itu.", shared), wrong("Perantaranya mati", "Obrolan di laptop Ibu lancar, jadi perantaranya nyala.", shared), right("HP ke router putus")] },
  { ask: "Garis sinyal penuh. Obrolan dan video gagal di HP Dini maupun di laptop Ibu.", task: "Kenapa yang dicurigai jalur router ke luar?", says: "Kayak yang tadi.", before: sheet([["Garis sinyal", "penuh"], ["HP Dini", "gagal"], ["Laptop Ibu", "gagal"]], [], ["Bukti"]), after: path({ cut: 1, look: 1 }), found: "Jalur itu dilewati semua yang gagal.",
    choices: [right("Dipakai semuanya"), wrong("HP dan laptopnya rusak", "Jarang dua perangkat rusak bersamaan. Cari yang dipakai bersama dulu.", shared), wrong("Letaknya terlalu jauh", "Garis sinyalnya penuh, jadi HP cukup dekat.", near)] },
];
const proofRight = (now: Round): Experiment => ({ ask: now.found, more: "Satu bukti belum cukup. Bandingkan aplikasi lain dan perangkat lain.", display: now.after, says: "Ketahuan dari buktinya!", complete: true });

/* 3. Another way out, and when it helps. */

const MAST: [string, string, string] = ["HP Dini", "Menara", "Perantara"];
const mobile = (): Experiment => ({
  ask: "Kabel dari router ke luar belum diperbaiki. HP Dini juga punya data seluler.", task: "Matikan Wi-Fi, lalu pakai data seluler.",
  display: path({ cut: 1 }), says: "Raka sudah menunggu.",
  moves: [{ label: "Pakai data seluler", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Pesannya terkirim. HP Dini tersambung ke menara seluler, bukan ke router di rumah.", more: "Garis sinyalnya sekarang mengukur HP ke menara. Kuota datanya ikut terpakai.",
    display: path({ stops: MAST, bars: 3 }), says: "Jalan lain!", moves: [{ label: "Tebak kapan menolong", next: () => quiz(helps, "Lihat bagian mana yang putus. Apakah bagian itu masih dilewati sesudah pindah sambungan?", helpRight) }],
  }) }],
});
const helps: Round[] = [
  { ask: "Komputer perantara obrolan sedang mati. Dini pindah dari Wi-Fi ke data seluler.", task: "Pesannya terkirim?", says: "Pindah aja, ah.", before: path({ under: ["nyala", "mati"] }), after: path({ stops: MAST, under: ["nyala", "mati"], look: 2 }), found: "Tetap tidak terkirim.",
    choices: [wrong("Ya, jalurnya baru", "Jalurnya baru, tapi tetap menuju perantara yang mati.", cure), right("Tidak, perantaranya mati"), wrong("Ya, asal sinyalnya penuh", "Garis sinyal tidak mengukur perantaranya.", lines)] },
  { ask: "Listrik rumah mati, jadi router ikut mati. Laptop Ibu cuma punya Wi-Fi. HP Dini punya data seluler.", task: "Mana yang masih bisa mengirim pesan?", says: "Gelap, nih.", before: path({ under: ["mati", "nyala"], bars: 0 }), after: path({ stops: MAST }), found: "HP Dini masih bisa, lewat menara.",
    choices: [right("HP Dini"), wrong("Laptop Ibu", "Laptop itu perlu router, dan routernya mati.", joined), wrong("Tidak ada", "Data seluler tidak lewat router di rumah.", cell)] },
  { ask: "Dini berangkat dari rumah. Di jalan, HP-nya memakai data seluler.", task: "Lewat mana pesannya?", says: "Sambil jalan.", before: path({ stops: ["HP Dini", "?", "Perantara"], under: ["?", "nyala"] }), after: path({ stops: MAST, look: 0 }), found: "Pesannya lewat menara seluler.",
    choices: [wrong("Router di rumah", "Router rumah terlalu jauh, dan data seluler tidak memakainya.", cell), wrong("Langsung ke HP Raka", "Pesannya tetap lewat perantara dulu.", joined), right("Menara seluler")] },
];
const helpRight = (now: Round): Experiment => ({ ask: now.found, more: "Data seluler adalah jalan lain ke luar. Ia menolong kalau yang bermasalah Wi-Fi, router atau kabelnya.", display: now.after, says: "Jadi tahu bedanya.", complete: true });

/* 4. A new case, with the evidence in a table and nothing pointed out. */

const library = (): Experiment => ({
  ask: "Kasus baru. Raka di perpustakaan, gambarnya tidak bisa dikirim lewat aplikasi obrolan.", more: "Wi-Fi perpustakaan dipakai banyak orang.", task: "Kumpulkan buktinya dulu.",
  display: sheet([["Garis sinyal HP", "?"], ["Aplikasi lain", "?"], ["HP orang lain", "?"]], [], ["Di perpustakaan"]), says: "Sabar, Raka.",
  moves: [{ label: "Kumpulkan bukti", next: () => quiz(places, "Garis sinyal untuk HP ke router. Aplikasi lain dan HP orang lain untuk bagian sesudahnya.", placeRight) }],
});
const kinds = ["HP ke router", "Router ke luar", "Perantara obrolan"];
const RAKA: [string, string, string] = ["HP Raka", "Router", "Perantara"];
function place(at: 0 | 1 | 2, seen: [string, string, string], says: string, no: Round["choices"]): Round {
  const others = [...no], after = [{ cut: 0, bars: 0, look: 0 }, { cut: 1, look: 1 }, { under: ["nyala", "mati"], look: 2 }] satisfies Way[];
  return { ask: "Gambar Raka belum terkirim lewat aplikasi obrolan. Ini hasil pemeriksaannya.", task: "Bagian mana yang bermasalah?", says, found: `Yang bermasalah ${["sambungan HP Raka ke router", "jalur router ke luar", "komputer perantara obrolan"].at(at)}.`,
    before: sheet([["Garis sinyal HP", seen[0]], ["Aplikasi lain", seen[1]], ["HP orang lain", seen[2]]], [], ["Di perpustakaan"]), after: path({ stops: RAKA, ...after.at(at) }), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const places = [
  place(1, ["penuh", "gagal", "gagal juga"], "Semua gagal.", [wrong(kinds.at(0)!, "Garis sinyalnya penuh, jadi HP ke router tersambung.", near), wrong(kinds.at(2)!, "Aplikasi lain juga gagal, padahal tidak memakai perantara obrolan.", other)]),
  place(0, ["kosong", "gagal", "lancar"], "Orang lain lancar.", [wrong(kinds.at(1)!, "HP orang lain lancar lewat jalur itu.", shared), wrong(kinds.at(2)!, "Aplikasi lain juga gagal, dan garis sinyalnya kosong.", other)]),
  place(2, ["penuh", "lancar", "obrolan gagal"], "Pilih-pilih, ya.", [wrong(kinds.at(0)!, "Garis sinyalnya penuh, dan aplikasi lain lancar.", near), wrong(kinds.at(1)!, "Aplikasi lain lancar lewat jalur itu.", other)]),
];
const placeRight = (now: Round): Experiment => ({ ask: now.found, more: "Tiga bukti itu saling melengkapi.", task: "Sekarang pilih tindakan yang cocok.", display: now.after, says: "Ketemu!",
  moves: [{ label: "Bantu Raka", next: () => quiz(acts, "Mendekat menolong HP ke router. Data seluler menghindari router. Perantara yang mati cuma bisa ditunggu.", actRight) }] });
const does = ["Dekati router", "Pakai data seluler", "Tunggu aplikasinya pulih"];
function act(at: 0 | 1 | 2, now: Way, ask: string, says: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Tindakan mana yang cocok?", says, found, before: path({ stops: RAKA, ...now }), after: at === 1 ? path({ stops: ["HP Raka", "Menara", "Perantara"] }) : path({ stops: RAKA }), choices: does.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const acts = [
  act(1, { cut: 1 }, "Kabel dari router perpustakaan ke luar putus. HP Raka punya data seluler.", "Tugasnya hari ini, lho.", "Gambarnya terkirim lewat menara.", [wrong(does.at(0)!, "Garis sinyalnya sudah penuh. Yang putus sesudah router.", near), wrong(does.at(2)!, "Aplikasinya tidak mati. Yang putus kabelnya.", other)]),
  act(2, { under: ["nyala", "mati"] }, "Perantara obrolan sedang mati. Aplikasi lain lancar.", "Bukan salah Raka.", "Perantaranya nyala lagi, lalu gambarnya terkirim.", [wrong(does.at(0)!, "Garis sinyalnya sudah penuh. Yang mati perantaranya.", near), wrong(does.at(1)!, "Lewat menara pun tetap menuju perantara yang mati.", cure)]),
  act(0, { bars: 1 }, "Raka duduk di pojok. Garis sinyalnya tinggal satu, dan kuota datanya habis.", "Kejauhan, tuh.", "Garis sinyalnya penuh, lalu gambarnya terkirim.", [wrong(does.at(1)!, "Kuota datanya habis, jadi tidak bisa dipakai.", cure), wrong(does.at(2)!, "Aplikasinya tidak mati. Yang lemah sambungan ke router.", other)]),
];
const actRight = (now: Round): Experiment => ({ ask: now.found, more: "Tindakan yang cocok bergantung pada bagian yang bermasalah.", display: now.after, says: "Terkirim!", complete: true });

export const WifiCoba = trials("coba", 1, parts, probe, mobile, library);
