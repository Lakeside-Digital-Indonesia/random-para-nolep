import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="72" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="48" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const RouterKesimpulan = summary([
  ["Router melihat tujuan.", panel("IP", "tujuannya")],
  ["Lalu pilih satu langkah.", panel("A ke B", "satu langkah")],
  ["Jalannya boleh beda.", panel("B atau C", "tetap sampai")],
  ["Satu kotak, dua tugas.", panel("2 tugas", "Wi-Fi, router")],
], "Router melihat [IP] tujuan, lalu memilih satu langkah berikutnya. Kalau satu jalan putus, router memilih jalan lain. Pesannya disusun lagi di perangkat penerima.");
