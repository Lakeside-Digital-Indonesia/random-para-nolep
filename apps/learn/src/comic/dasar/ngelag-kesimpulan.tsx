import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const NgelagKesimpulan = summary([
  ["Dihitung pulang pergi.", panel("150 + 150", "300 milidetik")],
  ["Tiga penyebabnya.", panel("Jarak", "router, queue")],
  ["Lebar bukan berarti dekat.", panel("10 kali", "tombol tetap")],
  ["Sinyal tidak menjamin.", panel("4 dari 4", "bisa terlambat")],
], "[Latency] adalah lamanya pulang pergi ke server. Datangnya dari jarak, banyaknya router dan [queue]. [Bandwidth] yang lebih besar mempercepat unduhan, bukan jaraknya.");
