import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";
import { FAR, NEAR } from "./cache-kejadian";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="80" fontSize="74" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="156" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const CacheKesimpulan = summary([
  ["Pertama kali, dari [RAM].", panel(`${FAR} langkah`, "lalu disalin")],
  ["Dibaca lagi, dari cache.", panel(`${NEAR} langkah`, "dekat CPU")],
  ["Penuh? Satu diganti.", panel("43 → 44", "data RAM aman")],
  ["Alamatnya terlalu banyak.", panel("4 alamat", "cuma 3 tempat")],
], "Cache menyimpan salinan isi RAM di dekat [CPU]. Data yang baru dibaca bisa diambil lagi dengan lebih sedikit langkah, selama salinannya belum diganti.");
