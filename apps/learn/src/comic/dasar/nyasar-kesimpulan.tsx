import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";
import { at } from "./nyasar-kejadian";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="82" fontSize={big.length > 11 ? 50 : big.length > 9 ? 62 : 78} fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const NyasarKesimpulan = summary([
  ["Tiap perangkat punya alamat.", panel(at(8), "HP Raka")],
  ["Beda angka, beda tujuan.", panel(at(3), "laptop Ibu")],
  ["Asalnya ikut ditulis.", panel("Dari, Ke", "bisa dibalas")],
  ["Pindah Wi-Fi, bisa berganti.", panel(at(14, 20), "HP Raka juga")],
], "Paket membawa dua [IP]: asal dan tujuannya. Jaringan mengantar menurut IP tujuan, dan IP asal dipakai untuk membalas. IP bisa berganti, jadi ia bukan nama pemiliknya.");
