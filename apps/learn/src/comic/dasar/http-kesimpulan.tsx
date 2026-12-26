import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const HttpKesimpulan = summary([
  ["Yang diminta ditulis.", panel("ambil", "/foto")],
  ["Yang datang berkode.", panel("200", "foto Moci")],
  ["Lihat angka depannya.", panel("2, 4, 5", "tiga golongan")],
  ["404 berarti hidup.", panel("404", "server membalas")],
], "[HTTP] adalah kesepakatan cara menulis [request] dan [response]. Request menyebut mau apa dan halamannya. Response membawa kode dan isi. Tanpa kode berarti tidak ada yang membalas.");
