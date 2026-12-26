import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const BootKesimpulan = summary([
  ["Program di chip jalan dulu.", panel("Chip", "program kecil")],
  ["Bagian penting diperiksa.", panel("Periksa", "sudah siap?")],
  ["Sistem operasi disalin.", panel("Salin", "lalu dijalankan")],
  ["Lalu layar utama muncul.", panel("Mulai", "proses pertama")],
], "[Boot] adalah tahap dari HP dinyalakan sampai siap dipakai. Tanpa program kecil di chip, tidak ada yang menyuruh [CPU] membaca penyimpanan.");
