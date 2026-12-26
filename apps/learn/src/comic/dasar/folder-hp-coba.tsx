import type { Experiment } from "../../lessons/Experiment";
import { trials } from "../../lessons/dasar";
import { right, sheet, wrong } from "../../lessons/kasus-ulang";
import { quiz, type Round } from "../../lessons/soal";
import { type Folder, shelves, trail, written } from "./folder-hp-kejadian";

const inner = ["Folder paling kiri langsung berisi file-nya.", "Letak dibaca dari luar ke dalam. Folder tepat sebelum nama file yang berisi file itu."] as const;
const outer = ["Folder yang dibuka dulu adalah yang paling dekat ke nama file.", "Letak dibaca dari kiri. Folder paling kiri dibuka paling dulu."] as const;
const linked = ["Salinan ikut berubah kalau aslinya diubah.", "Menyalin membuat file baru. Mengubah yang satu tidak mengubah yang lain."] as const;
const stays = ["Memindah meninggalkan satu file di tempat lama.", "Memindah hanya mengganti foldernya. File-nya tetap satu."] as const;
const doubles = ["Menyalin memindahkan file ke folder baru.", "Menyalin menambah satu file. Yang lama tetap di tempatnya."] as const;
const erased = ["File yang tidak ada di foldernya pasti sudah terhapus.", "Cari namanya di seluruh HP. Bisa jadi file-nya cuma pindah folder."] as const;
const bin = ["File yang dihapus pindah ke folder lain.", "File yang dihapus tidak ada di folder mana pun. Cek tempat sampahnya."] as const;
const album = ["Album di galeri selalu berupa folder.", "Tergantung HP-nya. Bandingkan letak file sebelum dan sesudah masuk album."] as const;
const list = ["Album di galeri tidak pernah mengubah letak file.", "Tergantung HP-nya. Bandingkan letak file sebelum dan sesudah masuk album."] as const;

const cats: Folder = { name: "Kucing", files: ["moci.jpg"] };

/* 1. Folders in folders, and how a place is written. */

const walk = (): Experiment => ({
  ask: "Folder boleh berisi folder lain. Di dalam folder Foto ada folder Kucing dan Sekolah.", task: "Mulai dari yang paling luar, buka folder Foto.",
  display: shelves([{ name: "Foto", files: ["Kucing", "Sekolah"] }, { name: "Unduhan", files: ["struk.jpg"] }]), says: "Folder di dalam folder?",
  moves: [{ label: "Buka folder Foto", next: () => ({
    feedback: "seen", ask: "Ini isi folder Foto. moci.jpg ada di dalam folder Kucing.", task: "Masuk ke folder Kucing.",
    display: shelves([cats, { name: "Sekolah", files: ["jadwal.jpg"] }], ["Kucing"]), says: "Itu dia foldernya.",
    moves: [{ label: "Buka folder Kucing", next: () => ({
      feedback: "seen", ask: "Letak lengkapnya: Foto / Kucing / moci.jpg.", more: "Baca dari kiri: folder paling luar dulu, nama file paling akhir.",
      display: trail(["Foto", "Kucing", "moci.jpg"], [2]), says: "Kayak alamat rumah.",
      moves: [{ label: "Baca letak lain", next: () => quiz(places, "Baca dari kiri ke kanan. Kiri paling luar, kanan paling dalam. Garis miring berarti masuk ke dalamnya.", placeRight) }],
    }) }],
  }) }],
});
function place(steps: [string, string, string, string], at: 0 | 1 | 2, task: string, says: string, found: string, no: [string, string]): Round {
  const miss = [...no], line = steps.join(" / ");
  return { ask: "Ini letak sebuah file. Baca dari kiri.", task, says, found, before: written(line), after: trail(steps, [at]), choices: steps.slice(0, 3).map((name, i) => i === at ? right(name) : wrong(name, miss.shift()!, at ? inner : outer)) };
}
const places = [
  place(["Foto", "Sekolah", "Ujian", "jadwal.jpg"], 2, "Folder mana yang langsung berisi jadwal.jpg?", "Panjang, ya.", "Ujian tepat sebelum nama file, jadi jadwal.jpg ada di dalam Ujian.", ["Foto paling luar. Di dalamnya masih ada dua folder lagi.", "Sekolah berisi folder Ujian, bukan langsung jadwal.jpg."]),
  place(["Gambar", "Cerita", "Hujan", "awan.jpg"], 0, "Folder mana yang dibuka paling dulu?", "Mulai dari mana?", "Gambar paling kiri, jadi dibuka paling dulu.", ["Cerita ada di dalam Gambar. Gambar dibuka dulu.", "Hujan paling dalam, jadi dibuka paling akhir."]),
  place(["Foto", "Liburan", "Pantai", "ombak.jpg"], 1, "Folder mana yang langsung berisi folder Pantai?", "Foto liburan!", "Liburan tepat sebelum Pantai, jadi Pantai ada di dalam Liburan.", ["Foto berisi Liburan. Pantai masih satu folder lebih dalam.", "Itu folder Pantai sendiri."]),
];
const placeRight = (now: Round): Experiment => ({ ask: now.found, more: "Letak file adalah urutan folder dari luar ke dalam, diakhiri nama file-nya.", display: now.after, says: "Sudah bisa baca!", complete: true });

/* 2. A copy is a file of its own. */

const copy = (): Experiment => ({
  ask: "moci.jpg ada di folder Kucing. Dini mau foto itu ada juga di folder Cetak.", task: "Salin moci.jpg ke folder Cetak.",
  display: shelves([cats, { name: "Cetak", files: [] }]), says: "Buat dicetak nanti.",
  moves: [{ label: "Salin ke Cetak", next: () => ({
    feedback: "seen", ask: "Sekarang ada dua file, satu di Kucing dan satu di Cetak.", more: "Namanya boleh sama, karena foldernya berbeda.", task: "Beri topi pada Moci di folder Cetak.",
    display: shelves([cats, { name: "Cetak", files: ["moci.jpg"] }], ["Cetak/moci.jpg"]), says: "Jadi dua!",
    moves: [{ label: "Beri topi", next: () => ({
      feedback: "seen", ask: "Moci di folder Cetak sekarang bertopi.", more: "Moci di folder Kucing tidak berubah.",
      display: shelves([cats, { name: "Cetak", files: [{ name: "moci.jpg", hat: true }] }], ["Cetak/moci.jpg"]), says: "Lucu topinya.",
      moves: [{ label: "Cari sebabnya", next: () => quiz(whys, "Hitung file-nya. Memindah tidak menambah file. Menyalin menambah satu file baru.", whyRight) }],
    }) }],
  }) }],
});
const whys: Round[] = [
  { ask: "Moci di folder Cetak bertopi. Moci di folder Kucing tetap tanpa topi.", task: "Kenapa cuma satu yang berubah?", says: "Kenapa, ya?", before: shelves([cats, { name: "Cetak", files: [{ name: "moci.jpg", hat: true }] }]), after: shelves([cats, { name: "Cetak", files: [{ name: "moci.jpg", hat: true }] }], ["Kucing/moci.jpg", "Cetak/moci.jpg"]),
    choices: [wrong("Yang di Kucing menyusul", "Tidak akan. Keduanya tidak saling terhubung.", linked), right("Keduanya file berbeda"), wrong("Namanya harus berbeda", "Namanya memang sama, dan itu tidak menghubungkan keduanya.", linked)], found: "Menyalin membuat file baru. Dua file itu berdiri sendiri." },
  { ask: "Folder Sekolah berisi jadwal.jpg. Raka memindahkannya ke folder Cetak.", task: "Sekarang ada berapa file jadwal.jpg?", says: "Dipindah, bukan disalin.", before: shelves([{ name: "Sekolah", files: ["jadwal.jpg"] }, { name: "Cetak", files: [] }]), after: shelves([{ name: "Sekolah", files: [] }, { name: "Cetak", files: ["jadwal.jpg"] }], ["Cetak/jadwal.jpg"]),
    choices: [right("Satu"), wrong("Dua", "Itu kalau disalin. Memindah tidak menambah file.", stays), wrong("Tidak ada", "File-nya ada di folder Cetak.", erased)], found: "Tetap satu file. Yang berganti cuma foldernya." },
  { ask: "Folder Cetak berisi awan.jpg. Dini menyalinnya ke Kucing, lalu menghapus yang di Cetak.", task: "awan.jpg mana yang masih ada?", says: "Aman, nggak?", before: shelves([{ name: "Cetak", files: ["awan.jpg"] }, { name: "Kucing", files: [] }]), after: shelves([{ name: "Cetak", files: [] }, { name: "Kucing", files: ["awan.jpg"] }], ["Kucing/awan.jpg"]),
    choices: [wrong("Tidak ada lagi", "Yang dihapus cuma yang di Cetak.", linked), wrong("Dua-duanya", "Yang di Cetak sudah dihapus.", doubles), right("Yang di Kucing")], found: "awan.jpg di folder Kucing masih ada, karena itu file sendiri." },
];
const whyRight = (now: Round): Experiment => ({ ask: now.found, more: "Memindah: tetap satu file. Menyalin: jadi dua file yang terpisah.", display: now.after, says: "Beda, ternyata.", complete: true });

/* 3. The same name in one folder, and the action that fits. */

const again = (): Experiment => ({
  ask: "Folder Cetak sudah berisi moci.jpg. Dini lupa, lalu mau menyalinnya sekali lagi ke sana.", task: "Coba salin moci.jpg ke folder Cetak lagi.",
  display: shelves([cats, { name: "Cetak", files: ["moci.jpg"] }]), says: "Tadi sudah belum, ya?",
  moves: [{ label: "Salin sekali lagi", next: () => ({
    feedback: "seen", mood: "Bingung", ask: "Dalam satu folder, dua file tidak boleh bernama sama.", more: "HP ini menambah angka di namanya. HP lain bisa menawarkan untuk mengganti, dan isi yang lama akan hilang.",
    display: shelves([cats, { name: "Cetak", files: ["moci.jpg", "moci-2.jpg"] }], ["Cetak/moci-2.jpg"]), says: "Jadi ada angkanya.",
    moves: [{ label: "Pilih tindakan", next: () => quiz(goals, "Tanya dulu: file-nya perlu ada di dua folder, pindah ke satu folder, atau ada yang berlebih?", goalRight) }],
  }) }],
});
const acts = ["Pindahkan", "Salin", "Hapus satu"];
function goal(at: 0 | 1 | 2, ask: string, says: string, from: Folder[], to: Folder[], look: string, found: string, no: Round["choices"]): Round {
  const others = [...no];
  return { ask, task: "Tindakan mana yang cocok?", says, found, before: shelves(from), after: shelves(to, [look]), choices: acts.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const goals = [
  goal(1, "Bunga perlu dicetak. Dini juga mau tetap menyimpannya di folder Foto.", "Butuh dua-duanya.", [{ name: "Foto", files: ["bunga.jpg"] }, { name: "Cetak", files: [] }], [{ name: "Foto", files: ["bunga.jpg"] }, { name: "Cetak", files: ["bunga.jpg"] }], "Cetak/bunga.jpg", "bunga.jpg disalin, jadi ada di Foto dan di Cetak.",
    [wrong(acts[0]!, "Kalau dipindah, bunga.jpg tidak ada lagi di folder Foto.", stays), wrong(acts[2]!, "bunga.jpg cuma satu. Kalau dihapus, tidak ada yang tersisa.", erased)]),
  goal(0, "jadwal.jpg salah masuk folder Kucing. Seharusnya cuma ada di folder Sekolah.", "Salah kamar.", [{ name: "Kucing", files: ["moci.jpg", "jadwal.jpg"] }, { name: "Sekolah", files: [] }], [cats, { name: "Sekolah", files: ["jadwal.jpg"] }], "Sekolah/jadwal.jpg", "jadwal.jpg dipindah ke Sekolah, dan tetap satu file.",
    [wrong(acts[1]!, "Kalau disalin, masih ada satu yang tertinggal di Kucing.", doubles), wrong(acts[2]!, "Kalau dihapus, jadwalnya hilang dari dua folder.", erased)]),
  goal(2, "Ada dua awan.jpg dengan isi yang sama. Dini cuma perlu yang di folder Foto.", "Kebanyakan.", [{ name: "Foto", files: ["awan.jpg"] }, { name: "Cetak", files: ["awan.jpg"] }], [{ name: "Foto", files: ["awan.jpg"] }, { name: "Cetak", files: [] }], "Foto/awan.jpg", "awan.jpg di Cetak dihapus. Yang di Foto tetap ada.",
    [wrong(acts[0]!, "Kalau yang di Cetak dipindah, namanya bertabrakan di folder Foto.", stays), wrong(acts[1]!, "Kalau disalin, file-nya malah bertambah.", doubles)]),
];
const goalRight = (now: Round): Experiment => ({ ask: now.found, more: "Sebelum bertindak, pikirkan file itu harus ada di mana saja sesudahnya.", display: now.after, says: "Rapi!", complete: true });

/* 4. A new case: a missing file, and an album that may or may not be a folder. */

const cake = (): Experiment => ({
  ask: "Kasus baru. Ibu ingat kue.jpg ada di folder Pesta. Sekarang ia tidak menemukannya di sana.", more: "Belum tentu terhapus.", task: "Cari kue.jpg di seluruh HP Ibu.",
  display: shelves([{ name: "Pesta", files: ["balon.jpg"] }], [], "Ibu"), says: "Kita cari dulu, Bu.", moves: [{ label: "Cari kue.jpg", next: () => quiz(faults, "Lihat hasil pencarian. Ada di folder lain, ada di dua folder, atau tinggal di tempat sampah?", faultRight) }],
});
const kinds = ["Disalin", "Dipindah", "Dihapus"];
function fault(at: 0 | 1 | 2, whose: string, says: string, seen: [string, string, string], look: number[], found: string, no: Round["choices"]): Round {
  const others = [...no], show = (rows: number[]) => sheet([["Folder Pesta", seen[0]], ["Folder Dapur", seen[1]], ["Tempat sampah", seen[2]]], rows, [`Mencari kue.jpg di HP ${whose}`]);
  return { ask: `Dulu kue.jpg di HP ${whose} cuma ada di folder Pesta. Ini hasil pencariannya sekarang.`, task: "Apa yang terjadi pada kue.jpg?", says, found, before: show([]), after: show(look), choices: kinds.map((label, i) => i === at ? right(label) : others.shift()!) };
}
const faults = [
  fault(1, "Ibu", "Ini hasilnya.", ["tidak ada", "ada", "tidak ada"], [0, 1], "kue.jpg tidak ada di Pesta, tapi ada di Dapur. File-nya dipindah.",
    [wrong(kinds[0]!, "Kalau disalin, kue.jpg masih ada di Pesta juga.", doubles), wrong(kinds[2]!, "File-nya ada di folder Dapur.", erased)]),
  fault(0, "Tante", "Kalau HP Tante?", ["ada", "ada", "tidak ada"], [0, 1], "kue.jpg ada di Pesta dan di Dapur. File-nya disalin.",
    [wrong(kinds[1]!, "Kalau dipindah, kue.jpg tidak ada lagi di Pesta.", stays), wrong(kinds[2]!, "File-nya ada di dua folder.", erased)]),
  fault(2, "Paman", "HP Paman juga.", ["tidak ada", "tidak ada", "ada"], [2], "kue.jpg cuma ada di tempat sampah. File-nya dihapus.",
    [wrong(kinds[0]!, "Kalau disalin, kue.jpg ada di dua folder.", doubles), wrong(kinds[1]!, "Kalau dipindah, kue.jpg ada di folder lain, bukan di tempat sampah.", bin)]),
];
const faultRight = (now: Round): Experiment => ({ ask: now.found, more: "Sekarang aplikasi galeri. Di sana ada album Kue yang menampilkan foto kue.jpg.", display: now.after, says: "Ketahuan!",
  moves: [{ label: "Lihat album Kue", next: () => ({
    feedback: null, ask: "Album belum tentu folder. Di sebagian HP, album cuma daftar foto. Di HP lain, album adalah folder.", task: "Bandingkan letak file sebelum dan sesudah masuk album.",
    display: sheet([["Album Kue", "ada kue.jpg"], ["Letak file", "belum dicek"]], [], ["Aplikasi galeri"]), says: "Tiap HP beda, ya?",
    moves: [{ label: "Cek letaknya", next: () => quiz(albums, "Kalau letaknya sama, album cuma daftar. Kalau berganti, dipindah. Kalau bertambah, disalin.", albumRight) }],
  }) }] });
const sorts = ["Cuma daftar foto", "Folder, file dipindah", "Folder, file disalin"];
function albumOf(at: 0 | 1 | 2, whose: string, says: string, after: [string, string?], found: string, no: [string, string]): Round {
  const miss = [...no], show = (look: number[]) => sheet([["Sebelum", "Dapur / kue.jpg"], ["Sesudah", after[0]], ...(after[1] ? [["Juga ada di", after[1]] as [string, string]] : [])], look, [`Letak kue.jpg di HP ${whose}`]);
  return { ask: `Di HP ${whose}, kue.jpg dimasukkan ke album Kue.`, task: "Album di HP ini berupa apa?", says, found, before: show([]), after: show(after[1] ? [1, 2] : [1]), choices: sorts.map((label, i) => i === at ? right(label) : wrong(label, miss.shift()!, at ? i ? stays : list : album)) };
}
const albums = [
  albumOf(1, "Ibu", "Letaknya berubah?", ["Kue / kue.jpg"], "Letaknya berganti dari Dapur ke Kue. Album ini folder, dan file-nya dipindah.", ["Kalau cuma daftar, letaknya tetap Dapur / kue.jpg.", "Kalau disalin, yang di Dapur masih ada."]),
  albumOf(0, "Raka", "HP Raka gimana?", ["Dapur / kue.jpg"], "Letaknya tetap di Dapur. Album ini cuma daftar foto.", ["Kalau dipindah, letaknya bukan Dapur lagi.", "Kalau disalin, ada dua letak."]),
  albumOf(2, "Paman", "Kok ada dua?", ["Dapur / kue.jpg", "Kue / kue.jpg"], "Ada dua letak, di Dapur dan di Kue. Album ini folder, dan file-nya disalin.", ["Kalau cuma daftar, letaknya tetap satu.", "Kalau dipindah, yang di Dapur tidak ada lagi."]),
];
const albumRight = (now: Round): Experiment => ({ ask: now.found, more: "HP lain bisa berbeda. Sebelum menghapus foto di album, cek dulu letak file-nya.", display: now.after, says: "Cek dulu!", complete: true });

export const FolderHpCoba = trials("coba", 1, walk, copy, again, cake);
