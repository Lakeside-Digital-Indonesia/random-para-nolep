import { picture } from "../../lessons/Experiment";
import { summary } from "../../lessons/dasar";

/** Two lines of large print, so a quarter of a small screen can carry them. */
const panel = (big: string, line: string) => picture(<>
  <text x="210" y="84" fontSize="66" fontWeight="bold" stroke="none" textAnchor="middle">{big}</text>
  <text x="210" y="158" fontSize="46" fontWeight="bold" stroke="none" textAnchor="middle">{line}</text>
</>, `${big} ${line}`);

export const KirimKesimpulan = summary([
  ["Mengirim berarti naik.", panel("POST", "dari HP")],
  ["Naik sering lebih lama.", panel("8 detik", "turun 2 detik")],
  ["Tunggu kode server.", panel("100%", "belum tentu")],
  ["Ragu? Cek halamannya.", panel("2 gambar", "kalau asal ulang")],
], "Mengirim memakai [POST], membuka memakai [GET]. Garis di HP cuma menghitung yang berangkat. File tersimpan kalau [server] membalas berhasil. Kalau ragu, cek dulu sebelum mengirim ulang.");
