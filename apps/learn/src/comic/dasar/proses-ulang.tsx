import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Phone, phone } from "./proses-coba";

const seen = ["Yang tidak terlihat di layar pasti sudah berhenti.", "Proses bisa tetap berjalan di RAM tanpa tampil di layar."] as const;
const stored = ["Aplikasi yang terpasang pasti sedang berjalan.", "File hanya disimpan. Aplikasinya berjalan sesudah HP membuat prosesnya di RAM."] as const;
const gone = ["Menghentikan proses ikut menghapus aplikasinya.", "Menghentikan proses hanya mengosongkan ruangnya di RAM. File-nya tetap ada."] as const;
const forever = ["Proses yang tidak tampil pasti terus ada.", "HP bisa menghentikan proses yang tidak tampil. Simpan pekerjaan sebelum pindah aplikasi."] as const;
const always = ["HP selalu menghentikan proses begitu tampilannya ditutup.", "HP mengatur sendiri. Ada proses yang berlanjut, ada yang dihentikan."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const tale = (did: string, says: string, to: Phone, look: (keyof Phone)[], own: Own): Variant => ({
  ask: `Aplikasi Dongeng tampil di HP Ibu dan sedang bercerita. ${did}`, task: "Apa yang terjadi sesudah itu?", says, why: "Apa buktinya di gambar?",
  before: phone({ screen: "Dongeng", run: ["Dongeng"], files: ["Dongeng"] }, [], "Ibu"), after: phone(to, look, "Ibu"), ...own,
});
const ways = ["Ceritanya berlanjut", "Cuma prosesnya hilang", "File-nya ikut hilang"];

const map = (says: string, state: Phone, to: Phone, look: (keyof Phone)[], own: Own): Variant => ({
  ask: "Raka mencari jalan di Peta, lalu menonton Video. Pencariannya tidak disimpan.", task: "Apa yang tampak kalau Peta dibuka lagi?", says, why: "Dari mana kamu tahu?",
  before: phone(state, [], "Raka"), after: phone(to, look, "Raka"), ...own,
});
const views = ["Jalan yang tadi dicari", "Peta mulai dari awal", "Peta diunduh dulu"];

export const prosesCases: Cases = [
  {
    hint: "Baris RAM menunjukkan apa yang sedang berjalan. Baris File menunjukkan apa yang terpasang.",
    same: { ask: "Lagu dan Dongeng sama-sama bisa berjalan tanpa tampil di layar.", task: "Lihat baris Layar, [RAM] dan File satu per satu.", lesson: ["Lagu", "tidak tampil,", "tetap bunyi"], today: ["Dongeng", "cek RAM,", "lalu File"] },
    variants: [
      tale("Ibu menutup tampilannya.", "Ceritanya putus?", { screen: null, run: ["Dongeng"], files: ["Dongeng"] }, ["screen"], { found: "Tampilannya ditutup, ceritanya berlanjut.",
        choices: [right(ways[0]!), wrong(ways[1]!, "Yang ditutup cuma tampilannya. Prosesnya masih ada.", seen), wrong(ways[2]!, "Ibu tidak mencopotnya.", gone)],
        reasons: [wrong("Ada di baris File", "Itu cuma berarti terpasang.", stored), right("Ada di baris RAM"), wrong("Masih tampil di layar", "Yang tampil sekarang layar utama.", seen)] }),
      tale("Ibu menghentikan prosesnya.", "Sekarang bagaimana?", { screen: null, run: [], files: ["Dongeng"] }, ["screen", "run"], { found: "Ceritanya berhenti, dan Dongeng masih terpasang.",
        choices: [wrong(ways[0]!, "Tanpa proses, tidak ada yang bercerita.", stored), right(ways[1]!), wrong(ways[2]!, "File-nya tidak ikut terhapus.", gone)],
        reasons: [wrong("Yang tampil layar utama", "Tadi juga bisa begitu, padahal ceritanya berlanjut.", seen), wrong("Ada di baris File", "Itu menunjukkan masih terpasang, bukan bahwa ia berhenti.", stored), right("RAM kosong, File terisi")] }),
      tale("Ibu mencopotnya.", "Yang ini?", { screen: null, run: [], files: [] }, ["screen", "run", "files"], { found: "Ceritanya berhenti, dan Dongeng tidak terpasang lagi.",
        choices: [wrong(ways[0]!, "File dan prosesnya sudah tidak ada.", stored), wrong(ways[1]!, "Mencopot menghapus file-nya.", gone), right(ways[2]!)],
        reasons: [right("Baris File kosong"), wrong("Yang tampil layar utama", "Menutup tampilan juga begitu, padahal masih terpasang.", seen), wrong("Baris RAM kosong", "Itu cuma berarti prosesnya tidak ada. Bisa saja masih terpasang.", gone)] }),
    ],
  },
  {
    hint: "Cari Peta di baris RAM dulu. Kalau tidak ada, cari di baris File.",
    same: { ask: "Lukis dan Peta bisa dihentikan HP waktu tidak tampil.", task: "Kapan itu terjadi, HP yang mengatur. Yang penting perlu disimpan dulu.", lesson: ["Lukis", "dihentikan,", "gambar hilang"], today: ["Peta", "cek baris", "RAM dulu"] },
    variants: [
      map("Tadi sudah ketemu.", { screen: "Video", run: ["Video"], files: ["Peta", "Video"] }, { screen: "Peta", run: ["Video", "Peta"], files: ["Peta", "Video"] }, ["screen"], { found: "Peta mulai dari awal. Pencariannya hilang.",
        choices: [wrong(views[0]!, "Peta tadi tidak ada di RAM. Prosesnya sudah dihentikan.", forever), right(views[1]!), wrong(views[2]!, "File Peta masih ada, jadi tidak perlu mengunduh.", gone)],
        reasons: [right("Tadi tidak ada di RAM"), wrong("Tadi Peta tidak tampil", "Tidak tampil belum tentu berhenti.", seen), wrong("Ada di baris File", "Itu cuma berarti terpasang.", stored)] }),
      map("Semoga masih ada.", { screen: "Video", run: ["Video", "Peta"], files: ["Peta", "Video"] }, { screen: "Peta", run: ["Video", "Peta"], files: ["Peta", "Video"] }, ["screen"], { found: "Jalan yang tadi dicari masih tampak.",
        choices: [right(views[0]!), wrong(views[1]!, "Proses Peta masih ada di RAM, jadi keadaannya sama.", always), wrong(views[2]!, "File Peta masih ada, jadi tidak perlu mengunduh.", gone)],
        reasons: [wrong("Peta pasti terus berjalan", "Kali ini iya, tapi HP bisa menghentikannya.", forever), right("Tadi ada di RAM"), wrong("Ada di baris File", "File tidak menyimpan pencarian Raka.", stored)] }),
      map("Eh, sebentar.", { screen: "Video", run: ["Video"], files: ["Video"] }, { screen: null, run: ["Video"], files: ["Video", "Peta"] }, ["files"], { found: "HP mengunduh file Peta dulu.",
        choices: [wrong(views[0]!, "Peta tadi tidak ada di RAM dan tidak ada di File.", forever), wrong(views[1]!, "Tanpa file, tidak ada yang bisa dijalankan.", stored), right(views[2]!)],
        reasons: [wrong("Tadi tidak ada di RAM", "Kalau cuma itu, HP bisa membuat prosesnya lagi dari file.", gone), wrong("Tadi Peta tidak tampil", "Tidak tampil belum tentu dicopot.", seen), right("Tadi file Peta tidak ada")] }),
    ],
  },
];
