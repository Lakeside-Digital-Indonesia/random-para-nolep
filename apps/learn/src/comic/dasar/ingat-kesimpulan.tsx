import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="62" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const IngatKesimpulan = summary([
  ["Situs menaruh catatan.", panel("nama: Dini", "di browser")],
  ["HP lain tidak punya.", panel("HP Ibu", "Halo, siapa?")],
  ["Satu situs, satu catatan.", panel("Klub, bus", "tidak berbagi")],
  ["Dihapus, situs lupa.", panel("Catatan", "bukan akun")],
], "Situs mengingatmu lewat [cookie], catatan kecil di satu [browser] di satu perangkat. Kalau dihapus, situsnya lupa, tapi akun dan kirimanmu di situs tetap ada.");
