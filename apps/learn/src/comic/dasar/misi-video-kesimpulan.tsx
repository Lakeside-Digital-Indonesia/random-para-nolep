import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const MisiVideoKesimpulan = summary([
  ["Cadangan 0: datanya telat.", panel("0 detik", "baca jalurnya")],
  ["Jalurnya bisa sedang dibagi.", panel("Dibagi", "jeda yang lain")],
  ["Cadangan ada: lihat [CPU].", panel("40 detik", "hitung giliran")],
  ["Masih macet? Cek lagi.", panel("Cek lagi", "bisa dua sebab")],
], "Video yang macet terlihat sama dari luar. Buka buktinya dulu, pilih tindakan yang cocok, lalu periksa lagi hasilnya.");
