import { type Cases, right, type Variant, wrong } from "../../lessons/kasus-ulang";
import { type Part, type State, things } from "./aplikasi-kejadian";

const icon = ["Ikon menyimpan aplikasinya.", "Ikon hanya untuk membuka. Aplikasinya disimpan sebagai file di penyimpanan."] as const;
const heavy = ["Kalau aplikasinya tidak terlihat, harus dipasang ulang.", "Cek daftar aplikasi dulu. Kalau masih ada, ikonnya cukup ditaruh lagi."] as const;
const light = ["Ikon bisa ditaruh lagi walau aplikasinya sudah dicopot.", "Tanpa file, tidak ada yang bisa dibuka. Aplikasinya harus dipasang ulang."] as const;
const same = ["Menutup aplikasi sama dengan menghapusnya.", "Menutup hanya menyingkirkan tampilannya. File-nya tetap ada."] as const;
const tidy = ["Menghapus ikon menambah ruang penyimpanan.", "Ruangnya dipakai file aplikasi. Ruang itu kembali kalau aplikasinya dicopot."] as const;
const open = ["Ruang penyimpanan hanya dipakai saat aplikasinya terbuka.", "File aplikasi memakai ruang penyimpanan walau aplikasinya tertutup."] as const;

const on = (state: Partial<State>): State => ({ icon: true, file: true, open: false, ...state });
type Own = Pick<Variant, "choices" | "reasons" | "found">;

const chess = (says: string, state: State, to: State, look: Part[], own: Own): Variant => ({
  ask: "Kakek mau main Catur. Ini keadaan aplikasi Catur di HP Kakek.", task: "Langkah paling sedikit apa yang cukup?", says, why: "Kenapa langkah itu yang cukup?",
  before: things("Catur", state, [], ["Catur di HP Kakek"]), after: things("Catur", to, look, ["Catur di HP Kakek"]), ...own,
});
const room = (ask: string, says: string, state: State, to: State, look: Part[], own: Own): Variant => ({
  ask, task: "Ruang kosong di penyimpanan HP Raka jadi bagaimana?", says, why: "Kenapa begitu?",
  before: things("Karaoke", state, [], ["Karaoke di HP Raka"]), after: things("Karaoke", to, look, ["Karaoke di HP Raka"]), ...own,
});

export const aplikasiCases: Cases = [
  {
    hint: "Lihat kolom File dulu. Kalau tidak ada, pasang ulang. Kalau ada, lihat kolom Ikon.",
    same: { ask: "Arisan dan Catur diperiksa dengan cara yang sama.", more: "Cek file-nya dulu, baru ikonnya. Pilih langkah yang paling sedikit.", lesson: ["Arisan", "file ada,", "ikon hilang"], today: ["Catur", "cek file,", "lalu ikon"] },
    variants: [
      chess("Catur ke mana?", on({ icon: false }), on({ icon: false, open: true }), ["open"], { found: "Catur dibuka dari daftar aplikasi.",
        choices: [wrong("Pasang ulang", "File-nya masih ada, jadi tidak perlu mengunduh lagi.", heavy), right("Buka dari daftar aplikasi"), wrong("Ketuk ikonnya", "Ikonnya tidak ada di layar utama.", icon)],
        reasons: [wrong("Ikonnya tidak ada", "Itu baru separuhnya. Yang membuat Catur bisa dibuka file-nya.", icon), wrong("Tadi Catur sudah terbuka", "Tadi Catur belum terbuka.", same), right("File-nya masih ada")] }),
      chess("Sekarang kok lain.", on({ icon: false, file: false }), on({ open: true }), ["file", "open"], { found: "Catur dipasang ulang, lalu dibuka.",
        choices: [right("Pasang ulang"), wrong("Buka dari daftar aplikasi", "File-nya tidak ada, jadi Catur tidak ada di daftar.", light), wrong("Ketuk ikonnya", "Ikon dan file-nya tidak ada.", icon)],
        reasons: [right("Tadi file-nya tidak ada"), wrong("Tadi ikonnya tidak ada", "Kalau cuma ikonnya, daftar aplikasi masih cukup.", heavy), wrong("Tadi Catur ditutup", "Menutup tidak menghapus file.", same)] }),
      chess("Yang ini?", on({}), on({ open: true }), ["open"], { found: "Ikonnya diketuk, lalu Catur terbuka.",
        choices: [wrong("Pasang ulang", "File-nya masih ada, jadi tidak perlu mengunduh lagi.", heavy), wrong("Copot dulu", "Mencopot malah menghapus file-nya.", same), right("Ketuk ikonnya")],
        reasons: [wrong("Catur tidak terbuka", "Aplikasi yang tertutup bisa saja sudah dicopot. Cek file-nya.", same), right("Ikon dan file-nya ada"), wrong("Ikonnya berisi Catur", "Ikon cuma untuk membuka. Isinya di file.", icon)] }),
    ],
  },
  {
    hint: "Ruang penyimpanan dipakai file aplikasi. Lihat apakah file-nya bertambah, terhapus atau tetap.",
    same: { ask: "Piano dan Karaoke memakai ruang penyimpanan lewat file-nya.", more: "Ruang kosong berubah kalau ada file yang disimpan atau dihapus.", lesson: ["Piano", "dicopot,", "ruang kosong"], today: ["Karaoke", "cek apakah", "file berubah"] },
    variants: [
      room("Karaoke terpasang di HP Raka. Raka menghapus ikonnya dari layar utama.", "Hemat, dong?", on({}), on({ icon: false }), ["file"], { found: "Ruang kosongnya tetap.",
        choices: [wrong("Bertambah", "File Karaoke masih ada dan tetap memakai ruang.", tidy), right("Tetap"), wrong("Berkurang", "Tidak ada file baru yang disimpan.", icon)],
        reasons: [right("File-nya tidak terhapus"), wrong("Karaoke sedang tertutup", "Terbuka atau tertutup, file-nya tetap memakai ruang.", open), wrong("Ikonnya sudah hilang", "Ruang itu dipakai file, bukan ikonnya.", tidy)] }),
      room("Karaoke terpasang di HP Raka. Raka mencopotnya.", "Kalau dicopot?", on({}), on({ icon: false, file: false }), ["file"], { found: "Ruang kosongnya bertambah.",
        choices: [right("Bertambah"), wrong("Tetap", "File Karaoke terhapus, jadi ada ruang yang kembali kosong.", same), wrong("Berkurang", "Tidak ada file baru yang disimpan.", icon)],
        reasons: [wrong("Karaoke tertutup", "Menutup saja tidak mengosongkan ruang.", open), right("File-nya terhapus"), wrong("Ikonnya terhapus", "Ruang itu dipakai file, bukan ikonnya.", tidy)] }),
      room("Karaoke belum ada di HP Raka. Raka memasangnya, tapi belum membukanya.", "Belum kubuka, lho.", on({ icon: false, file: false }), on({}), ["file"], { found: "Ruang kosongnya berkurang.",
        choices: [wrong("Bertambah", "Ada file baru yang disimpan.", tidy), wrong("Tetap", "File-nya sudah disimpan walau Karaoke belum dibuka.", open), right("Berkurang")],
        reasons: [wrong("Ikonnya muncul", "Yang memakai ruang file-nya.", icon), wrong("Karaoke akan dibuka", "Ruangnya sudah terpakai sebelum dibuka.", open), right("File-nya disimpan")] }),
    ],
  },
];
