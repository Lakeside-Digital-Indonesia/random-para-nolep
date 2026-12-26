import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";
import { bytes, FIRST, kb, type Sound } from "./ukuran-kejadian";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="68" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="156" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);
const three: Sound = { long: 3, per: 44100, bits: 16, channels: 2 };

export const UkuranKesimpulan = summary([
  ["Detik, sampel, bit, kanal.", panel("× × ×", "dikalikan semua")],
  ["Bit dibagi 8 jadi byte.", panel(`${bytes(FIRST)*8} : 8`, `${bytes(FIRST)} byte`)],
  ["Dua kanal, dua kali.", panel("2 kanal", `${bytes({ ...FIRST, channels: 2 })} byte`)],
  ["Belum dikompresi.", panel(kb(three), "3 detik, mentah")],
], "Ukuran mentah rekaman adalah lama × sampel per detik × bit per sampel × [kanal], dibagi 8. Setelah [kompresi], ukurannya bisa lebih kecil dan tidak bisa ditebak dari rumus itu.");
