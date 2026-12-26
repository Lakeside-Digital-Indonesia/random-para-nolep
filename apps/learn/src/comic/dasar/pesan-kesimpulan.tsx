import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="78" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="50" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const PesanKesimpulan = summary([
  ["Pesan dipotong jadi paket.", panel("1 pesan", "3 paket")],
  ["Tiap paket punya nomor.", panel("1 2 3", "nomor urut")],
  ["Datangnya boleh acak.", panel("3 1 2", "disusun lagi")],
  ["Hilang satu, kirim satu.", panel("1 ? 3", "minta nomor 2")],
], "Pesan dikirim sebagai [paket]. Tiap paket membawa sebagian isi, nomor urut dan tujuannya. HP penerima menyusunnya menurut nomor, dan hanya paket yang hilang yang dikirim ulang.");
