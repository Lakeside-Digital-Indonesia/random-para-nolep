import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const InstalKesimpulan = summary([
  ["Unduh belum memasang.", panel("Unduh", "langkah 1 dari 4")],
  ["Diperbarui, data biasanya tetap.", panel("Perbarui", "file diganti")],
  ["Dicopot, data bisa hilang.", panel("Copot", "file terhapus")],
  ["Kenali pembuatnya dulu.", panel("Sumber", "harus jelas")],
], "HP mengunduh file pemasang, memeriksanya, menaruh file aplikasinya, lalu mendaftarkannya supaya punya ikon. Pasang dari sumber yang jelas.");
