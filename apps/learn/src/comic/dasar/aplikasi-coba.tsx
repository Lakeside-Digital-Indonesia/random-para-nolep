import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { home, type State, things } from "./aplikasi-kejadian";

const icon = ["Ikon menyimpan aplikasinya.", "Ikon hanya untuk membuka. Aplikasinya disimpan sebagai file di penyimpanan."] as const;
const shut = ["Aplikasi yang terpasang selalu dalam keadaan terbuka.", "Aplikasi bisa terpasang tanpa dibuka. File-nya tetap di penyimpanan."] as const;
const kept = ["File di penyimpanan ikut bekerja saat aplikasinya tertutup.", "File hanya disimpan. Yang bekerja adalah aplikasi yang sudah dibuka."] as const;
const same = ["Menutup aplikasi sama dengan menghapusnya.", "Menutup hanya menyingkirkan tampilannya. File-nya tetap ada."] as const;
const tidy = ["Menghapus ikon menambah ruang penyimpanan.", "Ruangnya dipakai file aplikasi. Ruang itu kembali kalau aplikasinya dicopot."] as const;
const heavy = ["Kalau aplikasinya tidak terlihat, harus dipasang ulang.", "Cek daftar aplikasi dulu. Kalau masih ada, ikonnya cukup ditaruh lagi."] as const;
const light = ["Ikon bisa ditaruh lagi walau aplikasinya sudah dicopot.", "Tanpa file, tidak ada yang bisa dibuka. Aplikasinya harus dipasang ulang."] as const;

const on = (state: Partial<State>): State => ({ icon: true, file: true, open: false, ...state });

/* 1. Three things that share a name. */

const three = (): Experiment => ({
  ask: "Raka cuma menghapus ikon Piano. File Piano, yaitu instruksi dan bunyinya, tetap di penyimpanan HP.", more: "Piano belum dibuka.", task: "Coba buka dari daftar aplikasi, tanpa ikonnya.",
  display: things("Piano", on({ icon: false })), says: "Oh, cuma ikonnya.",
  moves: [{ label: "Buka Piano dari daftar", next: () => ({
    feedback: "seen", mood: "Senang", ask: "Piano terbuka, walau ikonnya tidak ada di layar utama.", more: "HP membaca file Piano, lalu menampilkannya di layar. Yang terbuka ini hal ketiga.",
    display: things("Piano", on({ icon: false, open: true })), says: "Bisa main lagi!",
    moves: [{ label: "Bedakan ketiganya", next: () => quiz(parts, "Ikon untuk diketuk. File disimpan terus. Aplikasi yang terbuka menanggapi sentuhanmu sekarang.", partRight) }],
  }) }],
});
/** The buttons stay in their places. What is asked about moves. */
function part(at: 0 | 1 | 2, ask: string, task: string, says: string, state: State, found: string, no: [string, string]): Round {
  const names = ["Ikon Piano", "File Piano", "Piano yang terbuka"], miss = [...no];
  const beliefs = [icon, kept, shut];
  return { ask, task, says, found, before: things("Piano", state), after: things("Piano", state, [(["icon", "file", "open"] as const)[at]!]),
    choices: names.map((name, i) => i === at ? right(name) : wrong(name, miss.shift()!, at === 0 && i === 1 ? icon : beliefs[i]!)) };
}
const parts = [
  part(1, "Piano sedang tidak dibuka. Di pengaturan tertulis Piano memakai ruang penyimpanan.", "Apa yang memakai ruang itu?", "Padahal lagi kututup.", on({}), "Yang memakai ruang penyimpanan adalah file Piano.",
    ["Ikon cuma untuk diketuk. Instruksi dan bunyinya ada di file.", "Piano sedang tidak dibuka, tapi ruangnya tetap terpakai."]),
  part(2, "Dini menyentuh tuts do di layar, lalu terdengar bunyi do.", "Apa yang menanggapi sentuhannya?", "Do, re, mi.", on({ open: true }), "Yang menanggapi sentuhan adalah Piano yang terbuka.",
    ["Ikon ada di layar utama. Yang disentuh Dini tuts piano.", "File cuma disimpan. HP harus membukanya dulu sebagai aplikasi."]),
  part(0, "Raka menekan sesuatu di layar utama, lalu menggesernya ke halaman kedua. Piano tetap sama.", "Apa yang digeser Raka?", "Dipindah, ya?", on({}), "Yang digeser adalah ikon Piano.",
    ["File Piano di penyimpanan tidak ikut berpindah.", "Piano sedang tidak dibuka."]),
];
const partRight = (now: Round): Experiment => ({ ask: now.found, more: "Ikon, file dan aplikasi yang terbuka adalah tiga hal berbeda, walau namanya sama-sama Piano.", display: now.after, says: "Tiga hal, ya.", complete: true });

/* 2. Closed and opened again, and why that needs no download. */

const again = (): Experiment => ({
  ask: "Ikon Piano sudah ditaruh lagi di layar utama. Piano sedang terbuka.", task: "Tutup Piano, lalu lihat apa yang berubah.",
  display: things("Piano", on({ open: true })), says: "Istirahat dulu.",
  moves: [{ label: "Tutup Piano", next: () => ({
    feedback: "seen", ask: "Piano tidak terlihat lagi. HP kembali ke layar utama.", more: "Ikon dan file Piano tidak berubah.", task: "Sekarang buka lagi.",
    display: things("Piano", on({}), ["open"]), says: "Sudah kututup.",
    moves: [{ label: "Buka lagi", next: () => ({
      feedback: "seen", ask: "Piano langsung terbuka. HP tidak mengunduh apa pun.", more: "Bandingkan dengan waktu pertama kali memasangnya. Waktu itu HP mengunduh dulu.",
      display: things("Piano", on({ open: true }), ["open"]), says: "Cepat, ya.",
      moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Lihat kolom File. Kalau file-nya ada, HP bisa membuka aplikasinya tanpa mengunduh.", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Piano ditutup, lalu dibuka lagi. HP tidak mengunduh apa pun.", task: "Kenapa tidak perlu mengunduh?", says: "Kenapa, ya?", before: things("Piano", on({ open: true })), after: things("Piano", on({ open: true }), ["file"]),
    choices: [wrong("Piano ada di ikonnya", "Tadi ikonnya sempat dihapus, dan Piano tetap bisa dibuka.", icon), right("File-nya masih di HP"), wrong("Piano belum ditutup", "Tadi Piano sudah ditutup dan HP kembali ke layar utama.", shut)], found: "File Piano tetap di penyimpanan." },
  { ask: "HP Raka menghapus file Piano supaya ruangnya lega, tapi menyisakan ikonnya. Raka mengetuk ikon itu.", task: "Apa yang terjadi?", says: "HP Raka lain lagi.", before: things("Piano", on({ file: false }), [], ["Piano di HP Raka"]), after: things("Piano", on({ file: false }), ["file"], ["Piano di HP Raka"]),
    choices: [wrong("Piano langsung terbuka", "Ikon tidak berisi aplikasinya. File Piano sudah tidak ada.", icon), wrong("Piano terbuka tanpa bunyi", "Tanpa file, tidak ada instruksi yang bisa dijalankan.", icon), right("HP mengunduh Piano dulu")], found: "File Piano tidak ada, jadi HP harus mengunduhnya dulu." },
  { ask: "HP Dini dimatikan semalaman, lalu dinyalakan. Piano sedang tidak dibuka.", task: "Perlukah mengunduh Piano lagi?", says: "Semalaman mati.", before: things("Piano", on({})), after: things("Piano", on({}), ["file"]),
    choices: [right("Tidak, file-nya masih ada"), wrong("Ya, Piano sudah tertutup", "Tertutup bukan berarti terhapus. File-nya tetap ada.", same), wrong("Tidak, Piano terus terbuka", "Tidak ada aplikasi yang terbuka saat HP mati.", shut)], found: "File di penyimpanan tetap ada walau HP mati." },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Selama file-nya ada, aplikasi tetap terpasang. Menutup aplikasi tidak menghapus file-nya.", display: now.after, says: "Aman ditutup.", complete: true });

/* 3. Taking an app off the phone, and picking the action that fits. */

const off = (): Experiment => ({
  ask: "Dini menekan lama ikon Piano. Ada dua pilihan: hapus ikon dan copot.", more: "Hapus ikon sudah pernah dicoba Raka. Tulisannya di HP lain bisa sedikit berbeda.", task: "Sekarang coba copot.",
  display: things("Piano", on({})), says: "Copot itu apa?",
  moves: [{ label: "Copot Piano", next: () => ({
    feedback: "seen", mood: "Kaget", ask: "File Piano terhapus, dan ikonnya ikut hilang. Di daftar aplikasi juga tidak ada.", more: "Rekaman yang disimpan di dalam aplikasi bisa ikut terhapus. Periksa dulu sebelum mencopot.",
    display: things("Piano", on({ icon: false, file: false }), ["icon", "file"]), says: "Hilang semua!",
    moves: [{ label: "Pasang Piano lagi", next: () => ({
      feedback: "seen", ask: "HP mengunduh file Piano, lalu menaruh ikonnya lagi.", more: "Memasang berarti menaruh file aplikasi di HP. Mencopot berarti menghapusnya.",
      display: things("Piano", on({})), says: "Untung bisa dipasang.",
      moves: [{ label: "Pilih tindakan", next: () => quiz(goals, "Tanya dulu: aplikasinya masih mau dipakai? Kalau ya, file-nya jangan dihapus.", goalRight) }],
    }) }],
  }) }],
});
const acts = ["Hapus ikonnya", "Tutup aplikasinya", "Copot aplikasinya"];
function goal(at: 0 | 1 | 2, ask: string, says: string, from: State, to: State, look: (keyof State)[], found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Tindakan mana yang cocok?", says, found, before: things("Piano", from), after: things("Piano", to, look), choices: acts.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const goals = [
  goal(2, "Penyimpanan HP Dini hampir penuh, dan Piano tidak akan dipakai lagi.", "Butuh ruang, nih.", on({}), on({ icon: false, file: false }), ["file"], "Piano dicopot. Ruang yang dipakai file-nya jadi kosong.",
    [wrong(acts[0]!, "Ikonnya hilang, tapi file Piano tetap memakai ruang.", tidy), wrong(acts[1]!, "Piano memang sudah tertutup, dan file-nya tetap memakai ruang.", same)]),
  goal(0, "Layar utama HP Dini terlalu ramai. Piano masih mau dipakai besok lewat daftar aplikasi.", "Biar rapi.", on({}), on({ icon: false }), ["icon"], "Ikon Piano dihapus. File-nya tetap ada, jadi besok bisa dibuka.",
    [wrong(acts[1]!, "Piano sudah tertutup, dan ikonnya masih di layar utama.", same), wrong(acts[2]!, "Kalau dicopot, besok harus memasangnya lagi.", heavy)]),
  goal(1, "Piano sedang terbuka. Dini mau ke layar utama dulu, lalu main Piano lagi nanti.", "Nanti lanjut.", on({ open: true }), on({}), ["open"], "Piano ditutup. Ikon dan file-nya tetap ada.",
    [wrong(acts[0]!, "Menghapus ikon tidak menutup Piano, dan nanti ikonnya harus dicari.", icon), wrong(acts[2]!, "Kalau dicopot, nanti harus memasangnya lagi.", heavy)]),
];
const goalRight = (now: Round): Experiment => ({ ask: now.found, more: "Tiga tindakan, tiga akibat. Hanya mencopot yang menghapus file aplikasinya.", display: now.after, says: "Pas!", complete: true });

/* 4. A new case: an app that is said to be gone, and the least that brings it back. */

const mother = (): Experiment => ({
  ask: "Kasus baru. Ibu bilang aplikasi Arisan hilang dari HP-nya.", more: "Kata “hilang” bisa berarti beberapa hal. Jangan memasang ulang dulu.", task: "Cek HP Ibu.",
  display: home(["Kamera", null], "Ibu"), says: "Tenang, Bu.", moves: [{ label: "Cek HP Ibu", next: () => quiz(cases, "Kalau masih ada di daftar aplikasi, file-nya masih ada. Lalu cek ikonnya.", caseRight) }],
});
type Seen = [icon: string, list: string, room: string];
const found = ([sign, listed, room]: Seen, look: number[] = []) => sheet([["Ikon di layar utama", sign], ["Di daftar aplikasi", listed], ["Ruang terpakai", room]], look, ["Aplikasi Arisan di HP Ibu"]);
const kinds = ["Arisan dicopot", "Cuma ikonnya dihapus", "Arisan cuma tertutup"];
function claim(at: 0 | 1 | 2, ask: string, says: string, seen: Seen, look: number[], told: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Apa yang terjadi?", says, found: told, before: found(seen), after: found(seen, look), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const cases = [
  claim(1, "Ibu tidak melihat Arisan di layar utama. Ini hasil pemeriksaannya.", "Oh, begitu.", ["tidak ada", "ada", "ada"], [0, 1], "Arisan masih terpasang. Yang tidak ada cuma ikonnya.",
    [wrong(kinds[0]!, "Kalau dicopot, Arisan tidak akan ada di daftar aplikasi.", heavy), wrong(kinds[2]!, "Menutup aplikasi tidak menghapus ikonnya.", same)]),
  claim(0, "Besoknya Ibu tidak melihat Arisan lagi. Hasil pemeriksaannya berbeda.", "Hilang lagi?", ["tidak ada", "tidak ada", "tidak ada"], [1, 2], "File Arisan sudah tidak ada, jadi Arisan memang dicopot.",
    [wrong(kinds[1]!, "Kalau cuma ikonnya, Arisan masih ada di daftar aplikasi.", light), wrong(kinds[2]!, "Aplikasi yang tertutup tetap ada di daftar aplikasi.", same)]),
  claim(2, "Tadi Ibu melihat Arisan, sekarang yang tampak layar utama.", "Yang ini gampang.", ["ada", "ada", "ada"], [0, 1], "Ikon dan file Arisan masih ada. Arisan cuma tertutup.",
    [wrong(kinds[0]!, "Kalau dicopot, Arisan tidak akan ada di daftar aplikasi.", same), wrong(kinds[1]!, "Ikonnya masih ada di layar utama.", icon)]),
];
const caseRight = (now: Round): Experiment => ({ ask: now.found, more: "Buktinya ada di daftar aplikasi dan layar utama.", task: "Sekarang bantu Ibu membuka Arisan.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Bantu Ibu", next: () => quiz(fixes, "Pilih langkah yang paling sedikit. File tidak ada, pasang ulang. Cuma ikon yang tidak ada, taruh lagi.", fixRight) }] });
const steps = ["Taruh ikonnya lagi", "Ketuk ikonnya", "Pasang ulang"];
function fix(at: 0 | 1 | 2, whose: string, says: string, seen: Seen, told: string, no: Round["choices"]): Round {
  const others = [...no], show = (look: number[] = []) => sheet([["Ikon di layar utama", seen[0]], ["Di daftar aplikasi", seen[1]], ["Ruang terpakai", seen[2]]], look, [`Aplikasi Arisan di HP ${whose}`]);
  return { ask: `${whose} mau membuka Arisan lewat ikon di layar utama. Ini keadaan HP-nya.`, task: "Langkah paling sedikit apa yang cukup?", says, found: told, before: show(), after: show([at === 2 ? 1 : 0]), choices: steps.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const fixes = [
  fix(2, "Tante", "Tante juga hilang.", ["tidak ada", "tidak ada", "tidak ada"], "Arisan dipasang ulang. File dan ikonnya ada lagi.",
    [wrong(steps[0]!, "Tidak ada file yang bisa dibuka oleh ikon itu.", light), wrong(steps[1]!, "Ikonnya tidak ada di layar utama.", icon)]),
  fix(0, "Ibu", "Kalau HP Ibu?", ["tidak ada", "ada", "ada"], "Ikon Arisan ditaruh lagi dari daftar aplikasi.",
    [wrong(steps[1]!, "Ikonnya belum ada di layar utama.", icon), wrong(steps[2]!, "File-nya masih ada, jadi tidak perlu mengunduh lagi.", heavy)]),
  fix(1, "Paman", "Paman ikut tanya.", ["ada", "ada", "ada"], "Ikonnya diketuk, lalu Arisan terbuka.",
    [wrong(steps[0]!, "Ikonnya sudah ada di layar utama.", icon), wrong(steps[2]!, "File-nya masih ada, jadi tidak perlu mengunduh lagi.", heavy)]),
];
const fixRight = (now: Round): Experiment => ({ ask: now.found, more: "Cek daftar aplikasi sebelum memasang ulang. Bisa jadi yang hilang cuma ikonnya.", display: now.after, says: "Beres!", complete: true });

export const AplikasiCoba = trials("coba", 1, three, again, off, mother);
