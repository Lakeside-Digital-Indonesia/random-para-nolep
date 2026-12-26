import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";
import { grey, MOCI, Pixels } from "./simpan-foto-kejadian";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="80" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="156" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const SimpanFotoKesimpulan = summary([
  ["Gambar terdiri dari [piksel].", picture(<Pixels rows={MOCI.map(line => line.map(grey))} x={105} y={6} size={42} />, "Wajah Moci dari 5 kali 4 piksel.")],
  ["Tiap piksel berisi bilangan.", panel("255, 255, 0", "kuning")],
  ["Lebar dan tinggi dua kali.", panel("4 kali", "pikselnya")],
  ["File bisa lebih ringkas.", panel("10 kali 110", "di file")],
], "Gambar disimpan sebagai bilangan untuk tiap piksel. Mengganti satu bilangan mengubah satu piksel. Data mentah dihitung dari semua piksel, sedangkan file bisa ditulis lebih ringkas.");
