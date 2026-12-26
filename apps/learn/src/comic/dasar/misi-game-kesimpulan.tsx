import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const MisiGameKesimpulan = summary([
  ["Jauh: pilih server dekat.", panel("Jarak", "pindah server")],
  ["Jalur penuh: jeda unduhan.", panel("Queue", "jeda unduhan")],
  ["Gambar kurang: HP-nya.", panel("12 dari 30", "kurangi hiasan")],
  ["Masih tersendat? Ukur lagi.", panel("Ukur lagi", "bisa dua sebab")],
], "Unduhan cepat tidak menjamin game mulus. Ukur [latency] dan bagian-bagiannya, cek jalurnya, lalu hitung gambar tiap detiknya. Baru bertindak.");
