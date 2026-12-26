import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const BandwidthKesimpulan = summary([
  ["B besar, b kecil.", panel("1 MB", "8 Mb")],
  ["Kali 8, baru dibagi.", panel("80 : 10", "8 detik")],
  ["Ramai berarti dibagi.", panel("10 Mbps", "5 dan 5")],
  ["Yang sempit menentukan.", panel("50, 10, 40", "jadi 10")],
], "[Bandwidth] adalah banyaknya data yang bisa lewat tiap detik, ditulis dalam [Mbps]. Ukuran file ditulis dalam MB, jadi kalikan 8 dulu sebelum membaginya.");
