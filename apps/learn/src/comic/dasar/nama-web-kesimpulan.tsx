import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";
import { FIRST, SECOND, SITE } from "./nama-web-kejadian";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize={big.length > 12 ? 46 : 60} fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const NamaWebKesimpulan = summary([
  ["Yang diketik nama.", panel(SITE, "mudah diingat")],
  ["Angkanya dicarikan.", panel(FIRST, "untuk paket")],
  ["Server boleh pindah.", panel(SECOND, "nama tetap")],
  ["HP menyimpan sementara.", panel("IP lama", "sampai habis")],
], "[Domain] adalah nama situs, dan [DNS] mencarikan [IP]-nya. Karena itu [server] bisa pindah tanpa ganti nama. HP menyimpan IP-nya sementara, jadi perubahan tidak langsung terlihat.");
