import { type Cases, right, sheet, type Variant, wrong } from "../../lessons/kasus-ulang";
import { HOME, inside, off, SYSTEM } from "./boot-kejadian";

const order = ["Tahap menyalakan HP boleh berjalan dalam urutan apa saja.", "Program kecil dulu, lalu pemeriksaan, lalu sistem operasi disalin, lalu proses pertama."] as const;
const self = ["Sistem operasi bisa menyalin dirinya sendiri dari penyimpanan.", "Ia belum berjalan. Program kecil di chip yang mengatur penyalinannya."] as const;
const lasting = ["Isi RAM tetap ada saat HP mati.", "RAM kosong tanpa listrik. Yang tetap ada isi chip dan penyimpanan."] as const;
const lost = ["Mematikan HP menghapus isi penyimpanan.", "Yang disimpan tetap ada. Yang hilang isi RAM."] as const;
const resume = ["Semua aplikasi yang tadi berjalan pasti langsung berjalan lagi.", "Prosesnya harus dimulai lagi. File aplikasinya tetap ada di penyimpanan."] as const;

type Own = Pick<Variant, "choices" | "reasons" | "found">;
const names = ["Program kecil", "Pemeriksaan", "Salin sistem operasi", "Proses pertama"];
const watch = (done: number, says: string, own: Own): Variant => {
  const rows = names.map((name, i): [string, string] => [name, i < done ? "selesai" : "belum"]);
  return { ask: "Jam pintar Paman juga komputer, dan sedang boot. Ini catatan tahapnya.", task: "Apa yang dikerjakan berikutnya?", says, why: "Dari mana kamu tahu?", before: sheet(rows, [], ["Jam pintar Paman"]), after: sheet(rows, [done], ["Jam pintar Paman"]), ...own };
};
const jobs = ["Periksa bagian penting", "Salin sistem operasi", "Mulai proses pertama"];
const on = { ...off, screen: HOME, ram: [SYSTEM, HOME] };
const tablet = (ask: string, task: string, says: string, disk: string[], ram: string[], own: Own): Variant => ({
  ask: `${ask} Baterai tabletnya habis, lalu diisi dan dinyalakan lagi.`, task, says, why: "Kenapa begitu?", before: inside({ ...on, screen: ram.at(-1)!, ram: [SYSTEM, ...ram], disk: [SYSTEM, ...disk] }, [], "tablet Ibu"), after: inside({ ...on, disk: [SYSTEM, ...disk] }, ["ram", "disk"], "tablet Ibu"), ...own,
});
const fates = ["Masih ada", "Hilang", "Ada, belum berjalan"];

export const bootCases: Cases = [
  {
    hint: "Baca dari atas ke bawah. Baris pertama yang belum selesai adalah tahap berikutnya.",
    same: { ask: "HP dan jam pintar sama-sama komputer, jadi sama-sama perlu boot.", more: "Mulai dari program kecil di chip sampai proses pertama.", lesson: ["HP Kakek", "berhenti", "di logo"], today: ["Jam Paman", "cari tahap", "berikutnya"] },
    variants: [
      watch(2, "Jamnya muter terus.", { found: "Berikutnya sistem operasi disalin ke RAM.",
        choices: [wrong(jobs[0]!, "Pemeriksaannya sudah selesai.", order), right(jobs[1]!), wrong(jobs[2]!, "Sistem operasi belum disalin, jadi belum bisa memulai proses.", self)],
        reasons: [right("Pemeriksaan selesai"), wrong("Sistem operasi berjalan", "Ia belum disalin, jadi belum berjalan.", self), wrong("Layarnya sudah menyala", "Layar yang menyala belum memberi tahu tahapnya.", order)] }),
      watch(1, "Baru dinyalakan.", { found: "Berikutnya bagian penting diperiksa.",
        choices: [right(jobs[0]!), wrong(jobs[1]!, "RAM dan penyimpanannya diperiksa dulu.", order), wrong(jobs[2]!, "Masih ada dua tahap sebelum itu.", order)],
        reasons: [wrong("RAM sudah terisi", "RAM masih kosong sebelum sistem operasi disalin.", lasting), wrong("Prosesnya sudah mulai", "Belum ada proses. Baru program kecil yang jalan.", self), right("Baru program kecil")] }),
      watch(3, "Dikit lagi, kayaknya.", { found: "Berikutnya proses pertama dimulai.",
        choices: [wrong(jobs[0]!, "Pemeriksaannya sudah selesai.", order), wrong(jobs[1]!, "Sistem operasi sudah disalin.", order), right(jobs[2]!)],
        reasons: [wrong("RAM masih kosong", "Sistem operasi sudah ada di RAM.", lasting), right("Penyalinan selesai"), wrong("Chip-nya perlu diisi", "Isi chip tersimpan tetap.", lasting)] }),
    ],
  },
  {
    hint: "Saat baterai habis, [RAM] kosong. Penyimpanan dan chip tetap ada isinya.",
    same: { ask: "Baterai habis sama akibatnya dengan mematikan HP.", more: "RAM kosong, lalu diisi lagi dari awal lewat boot.", lesson: ["HP Dini", "dimatikan,", "RAM kosong"], today: ["Tablet Ibu", "cek RAM", "dan Simpan"] },
    variants: [
      tablet("Ibu menulis surat dan sudah menyimpannya.", "Bagaimana suratnya?", "Suratnya panjang.", ["Surat"], ["Surat"], { found: "Suratnya masih ada di penyimpanan.",
        choices: [right(fates[0]!), wrong(fates[1]!, "Penyimpanan tidak kosong saat baterai habis.", lost), wrong(fates[2]!, "Surat tidak berjalan. Ia disimpan, lalu dibuka saat perlu.", resume)],
        reasons: [wrong("RAM menyimpannya", "RAM kosong saat baterai habis.", lasting), right("Sudah ada di Simpan"), wrong("Chip menyimpannya", "Chip berisi program kecil, bukan surat Ibu.", self)] }),
      tablet("Ibu menulis surat dan belum menyimpannya.", "Bagaimana suratnya?", "Yah, belum disimpan.", [], ["Surat"], { found: "Suratnya hilang bersama isi RAM.",
        choices: [wrong(fates[0]!, "Suratnya cuma ada di RAM.", lasting), right(fates[1]!), wrong(fates[2]!, "Surat bukan aplikasi. Isinya sudah tidak ada.", lasting)],
        reasons: [right("Cuma ada di RAM"), wrong("Boot menghapus Simpan", "Boot membaca penyimpanan, bukan menghapusnya.", lost), wrong("Sistem operasi menolak", "Yang hilang isi RAM, sejak baterainya habis.", lost)] }),
      tablet("Ibu memutar aplikasi Dongeng.", "Bagaimana aplikasi Dongeng?", "Ceritanya lanjut?", ["Dongeng"], ["Dongeng"], { found: "Dongeng masih terpasang, tapi belum berjalan.",
        choices: [wrong(fates[0]!, "File-nya ada, tapi prosesnya hilang bersama isi RAM.", resume), wrong(fates[1]!, "File Dongeng masih ada di penyimpanan.", lost), right(fates[2]!)],
        reasons: [wrong("Dongeng ikut terhapus", "File-nya masih ada di penyimpanan.", lost), wrong("RAM menyimpannya", "RAM kosong saat baterai habis.", lasting), right("Prosesnya perlu dimulai")] }),
    ],
  },
];
