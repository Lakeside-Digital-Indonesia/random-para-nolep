import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const ProsesKesimpulan = summary([
  ["Tampilan ditutup, [proses] jalan.", panel("Tutup", "proses tetap ada")],
  ["Proses dihentikan.", panel("Hentikan", "file tetap ada")],
  ["Aplikasi dicopot.", panel("Copot", "file terhapus")],
  ["HP juga bisa menghentikan.", panel("Simpan", "sebelum pindah")],
], "Proses adalah aplikasi yang sedang dijalankan HP. Menutup tampilannya belum tentu menghentikannya, dan HP bisa menghentikannya sendiri. Simpan yang penting.");
