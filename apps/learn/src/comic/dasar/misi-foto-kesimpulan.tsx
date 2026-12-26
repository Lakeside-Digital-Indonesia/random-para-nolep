import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const MisiFotoKesimpulan = summary([
  ["Ruang habis: pindahkan isi.", panel("1 MB", "perlu 4 MB")],
  ["Situs lain gagal: jaringan.", panel("Jaringan", "ganti jalur")],
  ["Kode 413: terlalu besar.", panel("413", "perkecil foto")],
  ["Masih gagal? Periksa lagi.", panel("Cek lagi", "bisa dua sebab")],
], "Tulisan gagalnya bisa sama, sebabnya berbeda. Cek ruang HP, coba situs lain, lalu baca kode dari [server]. Baru bertindak.");
