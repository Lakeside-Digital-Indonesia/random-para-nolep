import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const InternetKesimpulan = summary([
  ["Banyak jaringan.", panel("Internet", "jaringan + jaringan")],
  ["Tidak punya pusat.", panel("1 mati", "lainnya jalan")],
  ["Web cuma sebagian.", panel("Web, game", "satu jalan")],
  ["Antarnegara lewat kabel.", panel("Kabel laut", "di dasar laut")],
], "Internet adalah banyak jaringan milik [ISP] dan pihak lain yang saling tersambung, tanpa komputer pusat. Web, obrolan dan game sama-sama lewat situ.");
