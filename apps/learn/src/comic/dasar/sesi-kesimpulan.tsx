import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="62" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const SesiKesimpulan = summary([
  ["Sandi dikirim sekali.", panel("Kata sandi", "lalu tanda masuk")],
  ["Tandanya yang ditunjukkan.", panel("Tanda 27", "di tiap halaman")],
  ["Tandanya bisa habis.", panel("Habis", "akunnya tetap")],
  ["HP pinjaman? Keluar.", panel("Keluar", "tandanya dicoret")],
], "Sesudah masuk, server memberi tanda yang disimpan [browser] sebagai [cookie]. Selama tandanya berlaku, itulah [sesi]-mu. Di perangkat pinjaman, tekan keluar supaya tandanya dibatalkan.");
