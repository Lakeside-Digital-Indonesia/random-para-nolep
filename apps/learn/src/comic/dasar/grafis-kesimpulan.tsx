import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="80" fontSize="70" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="156" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const GrafisKesimpulan = summary([
  ["[CPU] menyiapkan instruksi.", panel("Siapkan", "2 giliran")],
  ["[GPU] menghitung piksel.", panel("8 piksel", "tiap giliran")],
  ["Kecil? CPU bisa cukup.", panel("2 piksel", "tanpa GPU")],
  ["Menunggu? Harus berurutan.", panel("160 → 80", "satu per satu")],
], "GPU mengerjakan banyak piksel bersamaan kalau pikselnya tidak saling menunggu. Pekerjaan kecil atau yang harus berurutan belum tentu terbantu.");
