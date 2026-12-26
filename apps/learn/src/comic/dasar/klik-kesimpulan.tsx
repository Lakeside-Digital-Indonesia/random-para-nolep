import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="60" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const KlikKesimpulan = summary([
  ["Ketukan dan alamat.", panel("1 dan 2", "layar, browser")],
  ["Cari, lalu teruskan.", panel("3 dan 4", "DNS, router")],
  ["Isi datang, digambar.", panel("5 dan 6", "server, browser")],
  ["Lihat gejalanya.", panel("Yang mana?", "tahap yang putus")],
], "Satu ketukan menjalankan enam tahap, dan tiap tahap memakai hasil tahap sebelumnya. Dari gejala di layar, kamu bisa menebak di mana perjalanannya putus.");
