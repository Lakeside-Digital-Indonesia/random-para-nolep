import { summary } from "../../lessons/dasar";
import { panel } from "./aplikasi-kesimpulan";

export const FolderHpKesimpulan = summary([
  ["Letak, dari luar ke dalam.", panel("A / B / C", "luar ke dalam")],
  ["Dipindah, tetap satu file.", panel("Pindah", "tetap 1 file")],
  ["Disalin, jadi dua file.", panel("Salin", "jadi 2 file")],
  ["Hilang? Cari namanya.", panel("Cari", "di seluruh HP")],
], "Letak file ditulis sebagai urutan folder dari luar ke dalam. Memindah mengganti foldernya, menyalin membuat file baru yang terpisah.");
