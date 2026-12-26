import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="62" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const BereaksiKesimpulan = summary([
  ["Tombol tampil duluan.", panel("Suka 4", "masih diam")],
  ["Programnya menyusul.", panel("Ditekan?", "angka + 1")],
  ["Ada yang cukup di HP.", panel("Malam", "tanpa internet")],
  ["Ada yang perlu server.", panel("Komentar", "harus terkirim")],
], "Halaman membawa program, biasanya [JavaScript]. Ia menunggu tekanan, lalu mengerjakan aturannya. Ada yang selesai di HP, ada yang mengirim [request].");
