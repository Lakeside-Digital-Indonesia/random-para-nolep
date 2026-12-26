import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
export const panel = (big: string, line: string) => picture(<>
  <text x="210" y="82" fontSize="78" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="152" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const AplikasiKesimpulan = summary([
  ["Ikon untuk membuka.", panel("Ikon", "untuk diketuk")],
  ["File-nya di penyimpanan.", panel("File", "tetap disimpan")],
  ["Ditutup, masih terpasang.", panel("Tutup", "file tetap ada")],
  ["Dicopot, file-nya terhapus.", panel("Copot", "file terhapus")],
], "Ikon, file aplikasi dan aplikasi yang terbuka adalah tiga hal berbeda. Kalau ikonnya hilang, cek daftar aplikasi dulu sebelum memasang ulang.");
